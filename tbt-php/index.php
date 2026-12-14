<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/lib/supabase.php';
require_once __DIR__ . '/lib/checkin.php';
require_once __DIR__ . '/lib/sheets.php';

function send_json(int $status, array $payload): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * @return array<string, mixed>
 */
function read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function get_bearer_token(): string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if ($header === '' && function_exists('getallheaders')) {
        $all = getallheaders();
        foreach ($all as $k => $v) {
            if (strtolower((string) $k) === 'authorization') {
                $header = (string) $v;
                break;
            }
        }
    }
    if (!str_starts_with($header, 'Bearer ')) {
        return '';
    }
    return trim(substr($header, 7));
}

/**
 * @return array{user: array<string, mixed>, profile: array<string, mixed>}
 */
function require_auth(): array
{
    $token = get_bearer_token();
    $user = SupabaseClient::getUserFromToken($token);
    if ($user === null) {
        send_json(401, ['error' => 'Nicht angemeldet']);
    }
    $profile = SupabaseClient::getOrCreateProfile($user);
    if ($profile === null) {
        send_json(500, ['error' => 'Profil konnte nicht geladen werden']);
    }
    return ['user' => $user, 'profile' => $profile];
}

/**
 * @return array{user: array<string, mixed>, profile: array<string, mixed>}
 */
function require_staff(): array
{
    $ctx = require_auth();
    if (!SupabaseClient::isStaff($ctx['profile'])) {
        send_json(403, ['error' => 'Nur für Trainer / Owner']);
    }
    return $ctx;
}

/**
 * @return array{user: array<string, mixed>, profile: array<string, mixed>}
 */
function require_owner(): array
{
    $ctx = require_auth();
    if (!SupabaseClient::isOwner($ctx['profile'])) {
        send_json(403, ['error' => 'Keine Berechtigung (nur Owner / Developer)']);
    }
    return $ctx;
}

function serve_html(string $filename): never
{
    $path = __DIR__ . '/' . $filename;
    if (!is_file($path)) {
        http_response_code(404);
        header('Content-Type: text/plain; charset=utf-8');
        echo 'Page not found';
        exit;
    }
    header('Content-Type: text/html; charset=utf-8');
    readfile($path);
    exit;
}

function tbt_generate_ref_code(int $year, ?int $month, string $memberName): string
{
    $clean = strtoupper(trim($memberName));
    $clean = preg_replace('/[^A-Z0-9]+/', '-', $clean) ?? '';
    $clean = trim($clean, '-');
    if ($clean === '') {
        $clean = 'MITGLIED';
    }
    $clean = substr($clean, 0, 14);
    $period = $month !== null
        ? sprintf('%04d-%02d', $year, $month)
        : sprintf('%04d-EINM', $year);
    return "TBT-{$period}-{$clean}";
}

/**
 * @param array<string, mixed> $p
 */
function tbt_compute_open_amount(array $p): float
{
    $status = (string) ($p['status'] ?? '');
    if ($status === 'paid' || $status === 'waived') {
        return 0.0;
    }
    $expected = (float) ($p['expected_amount'] ?? 0);
    $paid = (float) ($p['amount'] ?? 0);
    return max(0.0, $expected - $paid);
}

function handle_api(string $method, string $pathname): never
{
    // Health
    if ($pathname === '/api/health') {
        send_json(200, ['ok' => true, 'service' => 'tbt-fight-club-php']);
    }

    // Public client config
    if ($pathname === '/api/config' && $method === 'GET') {
        send_json(200, [
            'supabaseUrl' => TBT_SUPABASE_URL,
            'anonKey' => TBT_ANON_KEY,
            'siteUrl' => TBT_SITE_URL,
            'whatsappNumber' => TBT_WHATSAPP_NUMBER,
            'invitePrefix' => strtoupper(TBT_INVITE_PREFIX),
        ]);
    }

    // Public self-signup (email + password)
    if ($pathname === '/api/signup' && $method === 'POST') {
        $body = read_json_body();
        $email = strtolower(trim((string) ($body['email'] ?? '')));
        $password = (string) ($body['password'] ?? '');
        if ($email === '' || strlen($password) < 6) {
            send_json(400, ['error' => 'Bitte E-Mail und Passwort (mind. 6 Zeichen) angeben.']);
        }
        $fullName = trim((string) ($body['fullName'] ?? ''));
        if ($fullName === '') {
            $fullName = explode('@', $email)[0];
        }
        $phone = trim((string) ($body['phone'] ?? ''));

        $res = SupabaseClient::request('POST', '/auth/v1/admin/users', [
            'email' => $email,
            'password' => $password,
            'email_confirm' => true,
            'user_metadata' => ['full_name' => $fullName],
        ]);
        if (!$res['ok'] || !is_array($res['data']) || empty($res['data']['id'])) {
            $msg = (string) ($res['data']['msg'] ?? $res['data']['error_description'] ?? 'Registrierung fehlgeschlagen (evtl. existiert die E-Mail bereits).');
            send_json(400, ['error' => $msg]);
        }

        $gym = SupabaseClient::getTbtGym();
        if ($gym !== null) {
            SupabaseClient::request('POST', '/rest/v1/profiles', [
                'id' => $res['data']['id'],
                'full_name' => $fullName,
                'email' => $res['data']['email'] ?? $email,
                'phone' => $phone !== '' ? $phone : null,
                'role' => 'member',
                'language' => 'de',
                'gym_id' => $gym['id'],
            ], ['Prefer' => 'resolution=merge-duplicates']);
        }

        tbt_log_login_to_sheet(
            'Registrierung',
            'signup',
            ['id' => $res['data']['id'], 'email' => $res['data']['email'] ?? $email],
            ['full_name' => $fullName, 'email' => $res['data']['email'] ?? $email, 'role' => 'member']
        );

        send_json(201, ['ok' => true, 'email' => $res['data']['email'] ?? $email]);
    }

    // Document password login in Google Sheets & enforce 15-min pre-training window for members
    if ($pathname === '/api/auth/log-login' && $method === 'POST') {
        $ctx = require_auth();
        $isStaff = SupabaseClient::isStaff($ctx['profile']);
        $window = tbt_match_training_window();

        if (!$isStaff && !$window['allowed']) {
            send_json(403, [
                'ok' => false,
                'allowed' => false,
                'error' => $window['errorMessage'],
                'nextOpenAt' => $window['nextOpenAt'],
                'nextSession' => $window['nextSessionLabel'],
            ]);
        }

        tbt_log_login_to_sheet('Login', 'password', $ctx['user'], $ctx['profile'], $window);
        send_json(200, [
            'ok' => true,
            'allowed' => true,
            'status' => $window['status'],
            'training' => is_array($window['session']) ? $window['session']['label'] : null,
            'minutesLate' => $window['minutesLate'],
        ]);
    }

    // Redeem single-use invite code (atomically clears invite_code to NULL)
    if ($pathname === '/api/invite/claim' && $method === 'POST') {
        $body = read_json_body();
        $code = strtoupper(trim((string) ($body['code'] ?? '')));
        if ($code === '') {
            send_json(400, ['error' => 'Ungültiger Code']);
        }

        // Atomic consume: only one concurrent request can match invite_code = $code
        $claim = SupabaseClient::request(
            'PATCH',
            '/rest/v1/profiles?invite_code=eq.' . rawurlencode($code) . '&select=id',
            ['invite_code' => null],
            ['Prefer' => 'return=representation']
        );

        if (!$claim['ok'] || !is_array($claim['data']) || empty($claim['data'][0]['id'])) {
            send_json(400, ['error' => 'Ungültiger oder bereits benutzter Code.']);
        }

        $profileId = (string) $claim['data'][0]['id'];
        $authUser = SupabaseClient::request('GET', '/auth/v1/admin/users/' . rawurlencode($profileId));
        $email = is_array($authUser['data']) ? (string) ($authUser['data']['email'] ?? '') : '';

        if (!$authUser['ok'] || $email === '') {
            send_json(400, ['error' => 'Ungültiger Code']);
        }

        // Generate a one-time Supabase magiclink OTP so we can exchange it directly for a session
        $linkRes = SupabaseClient::request('POST', '/auth/v1/admin/generate_link', [
            'type' => 'magiclink',
            'email' => $email,
            'options' => ['redirect_to' => TBT_SITE_URL . '/dashboard'],
        ]);

        $hashedToken = is_array($linkRes['data'])
            ? (string) ($linkRes['data']['hashed_token'] ?? ($linkRes['data']['properties']['hashed_token'] ?? ''))
            : '';

        if (!$linkRes['ok'] || $hashedToken === '') {
            // Rollback invite code only if still NULL
            SupabaseClient::request(
                'PATCH',
                '/rest/v1/profiles?id=eq.' . rawurlencode($profileId) . '&invite_code=is.null',
                ['invite_code' => $code]
            );
            send_json(500, ['error' => 'Login konnte nicht gestartet werden.']);
        }

        // Verify the generated OTP to return a ready-to-use Supabase session
        $verifyRes = SupabaseClient::request('POST', '/auth/v1/verify', [
            'type' => 'magiclink',
            'token_hash' => $hashedToken,
        ], [], false);

        if (!$verifyRes['ok'] || !is_array($verifyRes['data']) || empty($verifyRes['data']['access_token'])) {
            // Rollback invite code only if still NULL
            SupabaseClient::request(
                'PATCH',
                '/rest/v1/profiles?id=eq.' . rawurlencode($profileId) . '&invite_code=is.null',
                ['invite_code' => $code]
            );
            send_json(500, ['error' => 'Session konnte nicht erstellt werden.']);
        }

        $sessionUser = is_array($verifyRes['data']['user'] ?? null)
            ? $verifyRes['data']['user']
            : ['id' => $profileId, 'email' => $email];
        tbt_log_login_to_sheet('Login', 'invite_code', $sessionUser, null);

        send_json(200, ['ok' => true, 'session' => $verifyRes['data']]);
    }

    // Current member profile & attendance stats
    if ($pathname === '/api/me' && $method === 'GET') {
        $ctx = require_auth();
        $userId = (string) $ctx['user']['id'];

        $attRes = SupabaseClient::request(
            'GET',
            '/rest/v1/attendances?profile_id=eq.' . rawurlencode($userId) .
            '&select=id,checked_in_at,session_id,class_sessions(starts_at,location,class_types(name))&order=checked_in_at.desc&limit=100'
        );
        $attendances = ($attRes['ok'] && is_array($attRes['data'])) ? $attRes['data'] : [];

        $monthStart = strtotime(gmdate('Y-m-01\T00:00:00\Z'));
        $thisMonth = 0;
        foreach ($attendances as $a) {
            if (strtotime((string) ($a['checked_in_at'] ?? '')) >= $monthStart) {
                $thisMonth++;
            }
        }

        $countRes = SupabaseClient::request(
            'GET',
            '/rest/v1/attendances?profile_id=eq.' . rawurlencode($userId) . '&select=id',
            null,
            ['Prefer' => 'count=exact', 'Range' => '0-0']
        );
        $contentRange = $countRes['headers']['content-range'] ?? '';
        $totalCount = count($attendances);
        if (preg_match('/\/(\d+)$/', $contentRange, $m) === 1) {
            $totalCount = (int) $m[1];
        }

        $formatted = array_map(static function (array $a): array {
            return [
                'id' => $a['id'] ?? null,
                'checked_in_at' => $a['checked_in_at'] ?? null,
                'session_id' => $a['session_id'] ?? null,
                'session_name' => $a['class_sessions']['class_types']['name'] ?? 'Training',
                'starts_at' => $a['class_sessions']['starts_at'] ?? ($a['checked_in_at'] ?? null),
                'location' => $a['class_sessions']['location'] ?? 'Hasnerstraße 76, 1160 Wien',
            ];
        }, $attendances);

        // Subscription & payments (best-effort if tables exist)
        $subRes = SupabaseClient::request(
            'GET',
            '/rest/v1/subscriptions?profile_id=eq.' . rawurlencode($userId) .
            '&status=in.(active,paused)&order=start_date.desc&limit=1'
        );
        $subscription = ($subRes['ok'] && is_array($subRes['data']) && !empty($subRes['data'][0]))
            ? $subRes['data'][0]
            : null;

        $payRes = SupabaseClient::request(
            'GET',
            '/rest/v1/member_payments?profile_id=eq.' . rawurlencode($userId) .
            '&order=year.desc,month.desc.nullsfirst,created_at.desc&limit=50'
        );
        $payments = ($payRes['ok'] && is_array($payRes['data'])) ? $payRes['data'] : [];
        $openTotal = 0.0;
        foreach ($payments as $pay) {
            if (is_array($pay)) {
                $openTotal += tbt_compute_open_amount($pay);
            }
        }

        $gymSettingsRes = SupabaseClient::request(
            'GET',
            '/rest/v1/gym_settings?select=bank_account_holder,bank_iban,bank_bic,bank_name,payment_instructions&limit=1'
        );
        $bankInfo = ($gymSettingsRes['ok'] && is_array($gymSettingsRes['data']) && !empty($gymSettingsRes['data'][0]))
            ? $gymSettingsRes['data'][0]
            : null;

        send_json(200, [
            'profile' => $ctx['profile'],
            'stats' => ['total' => $totalCount, 'thisMonth' => $thisMonth],
            'attendances' => $formatted,
            'subscription' => $subscription,
            'payments' => $payments,
            'openTotal' => round($openTotal, 2),
            'bankInfo' => $bankInfo,
        ]);
    }

    // Member reports bank transfer / card transfer sent
    if (preg_match('#^/api/me/payments/([0-9a-fA-F-]+)/transfer-sent$#', $pathname, $m) === 1 && $method === 'POST') {
        $ctx = require_auth();
        $userId = (string) $ctx['user']['id'];
        $paymentId = $m[1];
        $body = read_json_body();
        $noteInput = trim((string) ($body['notes'] ?? ''));

        $existingRes = SupabaseClient::request(
            'GET',
            '/rest/v1/member_payments?id=eq.' . rawurlencode($paymentId) .
            '&profile_id=eq.' . rawurlencode($userId) . '&limit=1'
        );
        if (!$existingRes['ok'] || !is_array($existingRes['data']) || empty($existingRes['data'][0])) {
            send_json(404, ['error' => 'Zahlung nicht gefunden.']);
        }
        $existing = $existingRes['data'][0];
        if (in_array((string) ($existing['status'] ?? ''), ['paid', 'waived'], true)) {
            send_json(400, ['error' => 'Diese Zahlung ist bereits abgeschlossen.']);
        }

        $nowIso = gmdate('Y-m-d\TH:i:s\Z');
        $prevNotes = trim((string) ($existing['notes'] ?? ''));
        $newNotes = $noteInput !== ''
            ? trim(($prevNotes !== '' ? $prevNotes . ' | ' : '') . 'Überweisung gemeldet: ' . $noteInput)
            : ($prevNotes !== '' ? $prevNotes : null);

        $upd = SupabaseClient::request(
            'PATCH',
            '/rest/v1/member_payments?id=eq.' . rawurlencode($paymentId) . '&profile_id=eq.' . rawurlencode($userId),
            [
                'status' => 'awaiting_confirmation',
                'payment_method' => 'ueberweisung',
                'paid_at' => $nowIso,
                'notes' => $newNotes,
                'updated_at' => $nowIso,
            ],
            ['Prefer' => 'return=representation']
        );
        if (!$upd['ok']) {
            send_json(500, ['error' => 'Status konnte nicht aktualisiert werden.']);
        }
        send_json(200, ['ok' => true, 'payment' => is_array($upd['data']) ? ($upd['data'][0] ?? null) : null]);
    }

    // Member QR check-in
    if ($pathname === '/api/checkin' && $method === 'POST') {
        $ctx = require_auth();
        $userId = (string) $ctx['user']['id'];
        $body = read_json_body();
        $token = trim((string) ($body['token'] ?? ''));

        $sessionId = tbt_verify_checkin_token($token);
        if ($sessionId === null) {
            send_json(400, [
                'status' => 'expired',
                'error' => 'QR-Code abgelaufen oder ungültig. Bitte scanne den aktuellen Code beim Trainer.',
            ]);
        }

        $sRes = SupabaseClient::request(
            'GET',
            '/rest/v1/class_sessions?id=eq.' . rawurlencode($sessionId) . '&select=id,starts_at,ends_at,location,class_types(name)&limit=1'
        );
        $session = ($sRes['ok'] && is_array($sRes['data']) && !empty($sRes['data'][0])) ? $sRes['data'][0] : null;
        if ($session === null) {
            send_json(404, ['status' => 'no-session', 'error' => 'Trainingseinheit wurde nicht gefunden.']);
        }

        $window = tbt_evaluate_session_window($session, time());
        $isStaff = SupabaseClient::isStaff($ctx['profile']);
        if (!$isStaff && !$window['allowed']) {
            send_json(403, [
                'status' => 'outside-window',
                'error' => $window['reason'],
                'openAt' => $window['openAt'],
            ]);
        }

        $sessionName = (string) ($session['class_types']['name'] ?? 'Training');
        $insRes = SupabaseClient::request('POST', '/rest/v1/attendances', [
            'profile_id' => $userId,
            'session_id' => $sessionId,
            'checked_in_by' => $userId,
        ], ['Prefer' => 'return=representation']);

        if (!$insRes['ok']) {
            $code = is_array($insRes['data']) ? (string) ($insRes['data']['code'] ?? '') : '';
            if ($code === '23505') {
                send_json(200, [
                    'status' => 'already',
                    'message' => 'Du bist für dieses Training bereits eingecheckt.',
                    'sessionName' => $sessionName,
                    'startsAt' => $session['starts_at'] ?? null,
                ]);
            }
            $msg = is_array($insRes['data']) ? (string) ($insRes['data']['message'] ?? 'Check-in fehlgeschlagen.') : 'Check-in fehlgeschlagen.';
            send_json(500, ['status' => 'error', 'error' => $msg]);
        }

        $countRes = SupabaseClient::request(
            'GET',
            '/rest/v1/attendances?profile_id=eq.' . rawurlencode($userId) . '&select=id',
            null,
            ['Prefer' => 'count=exact', 'Range' => '0-0']
        );
        $total = 1;
        if (preg_match('/\/(\d+)$/', $countRes['headers']['content-range'] ?? '', $m) === 1) {
            $total = (int) $m[1];
        }

        tbt_log_login_to_sheet('Check-in', 'qr_scan', $ctx['user'], $ctx['profile'], $window);

        send_json(200, [
            'status' => 'success',
            'message' => 'Erfolgreich eingecheckt!' . ($window['status'] === 'Zu spät' ? ' (Zu spät)' : ''),
            'attendanceStatus' => $window['status'],
            'minutesLate' => $window['minutesLate'],
            'sessionName' => $sessionName,
            'startsAt' => $session['starts_at'] ?? null,
            'totalCheckins' => $total,
        ]);
    }

    // Live rotating QR code token for staff
    if ($pathname === '/api/qr' && $method === 'GET') {
        require_staff();
        $sessionId = trim((string) ($_GET['sessionId'] ?? ''));
        if ($sessionId === '') {
            send_json(400, ['error' => 'sessionId fehlt']);
        }
        $token = tbt_generate_checkin_token($sessionId);
        $url = TBT_SITE_URL . '/scan?t=' . rawurlencode($token);
        $elapsed = time() % TBT_CHECKIN_WINDOW_SECONDS;
        $secondsLeft = TBT_CHECKIN_WINDOW_SECONDS - $elapsed;

        send_json(200, [
            'token' => $token,
            'url' => $url,
            'secondsLeft' => $secondsLeft,
            'windowSeconds' => TBT_CHECKIN_WINDOW_SECONDS,
        ]);
    }

    // Admin overview: sessions, members (with invite_code for owner), check-ins
    if ($pathname === '/api/admin/overview' && $method === 'GET') {
        $ctx = require_staff();
        $isOwner = SupabaseClient::isOwner($ctx['profile']);
        $gym = SupabaseClient::getTbtGym();
        if ($gym === null) {
            send_json(500, ['error' => 'Gym tbt nicht gefunden']);
        }

        $since = gmdate('Y-m-d\TH:i:s\Z', time() - 86400);
        $profileSelect = $isOwner
            ? 'id,full_name,email,phone,role,invite_code,created_at'
            : 'id,full_name,email,phone,role,created_at';

        $sessionsRes = SupabaseClient::request(
            'GET',
            '/rest/v1/class_sessions?starts_at=gte.' . rawurlencode($since) .
            '&select=id,starts_at,ends_at,capacity,location,class_type_id,class_types(name,gym_id)&order=starts_at.asc&limit=40'
        );
        $profilesRes = SupabaseClient::request(
            'GET',
            '/rest/v1/profiles?gym_id=eq.' . rawurlencode((string) $gym['id']) .
            '&select=' . $profileSelect . '&order=created_at.desc'
        );
        $allAttRes = SupabaseClient::request(
            'GET',
            '/rest/v1/attendances?select=id,profile_id,session_id,checked_in_at&order=checked_in_at.desc&limit=1000'
        );
        $classTypesRes = SupabaseClient::request(
            'GET',
            '/rest/v1/class_types?gym_id=eq.' . rawurlencode((string) $gym['id']) . '&select=id,name,level&order=name.asc'
        );

        $rawSessions = ($sessionsRes['ok'] && is_array($sessionsRes['data'])) ? $sessionsRes['data'] : [];
        $sessions = array_values(array_filter(
            $rawSessions,
            static fn(array $s): bool => ($s['class_types']['gym_id'] ?? null) === $gym['id']
        ));
        $profiles = ($profilesRes['ok'] && is_array($profilesRes['data'])) ? $profilesRes['data'] : [];
        $allAtt = ($allAttRes['ok'] && is_array($allAttRes['data'])) ? $allAttRes['data'] : [];
        $classTypes = ($classTypesRes['ok'] && is_array($classTypesRes['data'])) ? $classTypesRes['data'] : [];

        $countBySession = [];
        $countByProfile = [];
        $lastByProfile = [];
        foreach ($allAtt as $a) {
            $sid = (string) ($a['session_id'] ?? '');
            $pid = (string) ($a['profile_id'] ?? '');
            $countBySession[$sid] = ($countBySession[$sid] ?? 0) + 1;
            $countByProfile[$pid] = ($countByProfile[$pid] ?? 0) + 1;
            if (!isset($lastByProfile[$pid])) {
                $lastByProfile[$pid] = $a['checked_in_at'] ?? null;
            }
        }

        $sessionList = array_map(static function (array $s) use ($countBySession): array {
            $sid = (string) ($s['id'] ?? '');
            return [
                'id' => $sid,
                'name' => $s['class_types']['name'] ?? 'Training',
                'starts_at' => $s['starts_at'] ?? null,
                'ends_at' => $s['ends_at'] ?? null,
                'capacity' => $s['capacity'] ?? 30,
                'location' => $s['location'] ?? null,
                'checkin_count' => $countBySession[$sid] ?? 0,
            ];
        }, $sessions);

        $memberList = array_map(static function (array $p) use ($countByProfile, $lastByProfile): array {
            $pid = (string) ($p['id'] ?? '');
            $p['checkin_count'] = $countByProfile[$pid] ?? 0;
            $p['last_checkin_at'] = $lastByProfile[$pid] ?? null;
            return $p;
        }, $profiles);

        // Attach subscriptions & payment summaries (only full details for Owner)
        $subsRes = SupabaseClient::request('GET', '/rest/v1/subscriptions?status=in.(active,paused)&order=start_date.desc');
        $subsByProfile = [];
        if ($subsRes['ok'] && is_array($subsRes['data'])) {
            foreach ($subsRes['data'] as $s) {
                $spid = (string) ($s['profile_id'] ?? '');
                if ($spid !== '' && !isset($subsByProfile[$spid])) {
                    $subsByProfile[$spid] = $s;
                }
            }
        }

        $paymentsAvailable = false;
        $openByProfile = [];
        $lastPaidByProfile = [];
        $awaitingCount = 0;
        if ($isOwner) {
            $payRes = SupabaseClient::request(
                'GET',
                '/rest/v1/member_payments?order=paid_at.desc.nullslast,created_at.desc&limit=1000'
            );
            if ($payRes['ok'] && is_array($payRes['data'])) {
                $paymentsAvailable = true;
                foreach ($payRes['data'] as $pay) {
                    $ppid = (string) ($pay['profile_id'] ?? '');
                    if ($ppid === '') {
                        continue;
                    }
                    $openByProfile[$ppid] = ($openByProfile[$ppid] ?? 0.0) + tbt_compute_open_amount($pay);
                    if (($pay['status'] ?? '') === 'paid' && !isset($lastPaidByProfile[$ppid]) && !empty($pay['paid_at'])) {
                        $lastPaidByProfile[$ppid] = $pay['paid_at'];
                    }
                    if (($pay['status'] ?? '') === 'awaiting_confirmation') {
                        $awaitingCount++;
                    }
                }
            }
        }

        $memberList = array_map(static function (array $p) use ($isOwner, $subsByProfile, $openByProfile, $lastPaidByProfile): array {
            $pid = (string) ($p['id'] ?? '');
            $sub = $subsByProfile[$pid] ?? null;
            if ($isOwner) {
                $p['subscription'] = $sub;
                $p['open_total'] = round($openByProfile[$pid] ?? 0.0, 2);
                $p['last_paid_at'] = $lastPaidByProfile[$pid] ?? null;
            } else {
                // Staff sees only neutral access status, no financial amounts
                $p['access_status'] = $sub !== null ? (string) ($sub['status'] ?? 'active') : 'none';
            }
            return $p;
        }, $memberList);

        send_json(200, [
            'isOwner' => $isOwner,
            'sessions' => $sessionList,
            'members' => $memberList,
            'classTypes' => $classTypes,
            'totalCheckins' => count($allAtt),
            'paymentsAvailable' => $paymentsAvailable,
            'awaitingPaymentsCount' => $awaitingCount,
        ]);
    }

    // Owner: payments & open dues dashboard for a given year
    if ($pathname === '/api/admin/payments' && $method === 'GET') {
        require_owner();
        $year = isset($_GET['year']) ? (int) $_GET['year'] : (int) gmdate('Y');
        if ($year < 2020 || $year > 2100) {
            $year = (int) gmdate('Y');
        }
        $gym = SupabaseClient::getTbtGym();
        $payRes = SupabaseClient::request(
            'GET',
            '/rest/v1/member_payments?year=eq.' . $year . '&order=created_at.desc&limit=2000'
        );
        if (!$payRes['ok']) {
            send_json(200, [
                'available' => false,
                'year' => $year,
                'error' => 'Tabelle member_payments fehlt noch in der Datenbank. Bitte supabase/migrations/20260503_member_payments.sql ausführen.',
                'payments' => [],
                'awaiting' => [],
                'stats' => ['collected' => 0, 'openTotal' => 0, 'awaitingCount' => 0],
            ]);
        }
        $payments = is_array($payRes['data']) ? $payRes['data'] : [];
        $profileMap = [];
        if ($gym !== null) {
            $profRes = SupabaseClient::request(
                'GET',
                '/rest/v1/profiles?gym_id=eq.' . rawurlencode((string) $gym['id']) . '&select=id,full_name,email'
            );
            if ($profRes['ok'] && is_array($profRes['data'])) {
                foreach ($profRes['data'] as $pr) {
                    $profileMap[(string) $pr['id']] = (string) ($pr['full_name'] ?: ($pr['email'] ?? 'Mitglied'));
                }
            }
        }

        $collected = 0.0;
        $openTotal = 0.0;
        $awaiting = [];
        foreach ($payments as &$pay) {
            $pid = (string) ($pay['profile_id'] ?? '');
            $pay['member_name'] = $profileMap[$pid] ?? 'Mitglied';
            $rid = (string) ($pay['received_by'] ?? '');
            $pay['received_by_name'] = $rid !== '' ? ($profileMap[$rid] ?? null) : null;
            $status = (string) ($pay['status'] ?? '');
            if ($status === 'paid' || $status === 'partial') {
                $collected += (float) ($pay['amount'] ?? 0);
            }
            $openTotal += tbt_compute_open_amount($pay);
            if ($status === 'awaiting_confirmation') {
                $awaiting[] = $pay;
            }
        }
        unset($pay);

        send_json(200, [
            'available' => true,
            'year' => $year,
            'payments' => $payments,
            'awaiting' => $awaiting,
            'stats' => [
                'collected' => round($collected, 2),
                'openTotal' => round($openTotal, 2),
                'awaitingCount' => count($awaiting),
            ],
        ]);
    }

    // Owner: create or update a payment (cash / bank transfer / card / SEPA)
    if ($pathname === '/api/admin/payments' && $method === 'POST') {
        $ctx = require_owner();
        $body = read_json_body();
        $profileId = trim((string) ($body['profile_id'] ?? ''));
        if ($profileId === '') {
            send_json(400, ['error' => 'profile_id fehlt']);
        }
        $year = max(2020, min(2100, (int) ($body['year'] ?? gmdate('Y'))));
        $monthRaw = $body['month'] ?? null;
        $month = ($monthRaw !== null && $monthRaw !== '') ? max(1, min(12, (int) $monthRaw)) : null;
        $paymentType = (string) ($body['payment_type'] ?? 'monthly');
        $allowedTypes = ['monthly', 'enrollment', 'exam_fee', 'event', 'gear', 'other'];
        if (!in_array($paymentType, $allowedTypes, true)) {
            $paymentType = 'monthly';
        }
        $status = (string) ($body['status'] ?? 'paid');
        $allowedStatuses = ['pending', 'awaiting_confirmation', 'paid', 'partial', 'overdue', 'waived'];
        if (!in_array($status, $allowedStatuses, true)) {
            $status = 'paid';
        }
        $methodVal = (string) ($body['payment_method'] ?? 'bar');
        $allowedMethods = ['bar', 'ueberweisung', 'karte', 'sepa'];
        if (!in_array($methodVal, $allowedMethods, true)) {
            $methodVal = 'bar';
        }
        $expected = max(0.0, (float) ($body['expected_amount'] ?? 0));
        $amount = $status === 'waived' ? 0.0 : max(0.0, (float) ($body['amount'] ?? $expected));
        $nowIso = gmdate('Y-m-d\TH:i:s\Z');
        $isPaid = $status === 'paid';

        $gym = SupabaseClient::getTbtGym();
        $profRes = SupabaseClient::request('GET', '/rest/v1/profiles?id=eq.' . rawurlencode($profileId) . '&select=full_name&limit=1');
        $memberName = ($profRes['ok'] && is_array($profRes['data']) && !empty($profRes['data'][0]['full_name']))
            ? (string) $profRes['data'][0]['full_name']
            : 'MITGLIED';

        $payload = [
            'gym_id' => $gym['id'] ?? null,
            'profile_id' => $profileId,
            'year' => $year,
            'month' => $month,
            'payment_type' => $paymentType,
            'expected_amount' => $expected > 0 ? $expected : $amount,
            'amount' => $amount,
            'status' => $status,
            'payment_method' => $methodVal,
            'reference_code' => trim((string) ($body['reference_code'] ?? '')) ?: tbt_generate_ref_code($year, $month, $memberName),
            'due_date' => !empty($body['due_date']) ? (string) $body['due_date'] : null,
            'paid_at' => $isPaid ? $nowIso : (!empty($body['paid_at']) ? (string) $body['paid_at'] : null),
            'received_by' => $isPaid ? $ctx['user']['id'] : null,
            'confirmed_by' => $isPaid ? $ctx['user']['id'] : null,
            'confirmed_at' => $isPaid ? $nowIso : null,
            'notes' => trim((string) ($body['notes'] ?? '')) ?: null,
            'created_by' => $ctx['user']['id'],
            'updated_at' => $nowIso,
        ];

        $existingId = trim((string) ($body['id'] ?? ''));
        if ($existingId !== '') {
            unset($payload['created_by']);
            $res = SupabaseClient::request(
                'PATCH',
                '/rest/v1/member_payments?id=eq.' . rawurlencode($existingId),
                $payload,
                ['Prefer' => 'return=representation']
            );
        } else {
            $res = SupabaseClient::request(
                'POST',
                '/rest/v1/member_payments',
                $payload,
                ['Prefer' => 'return=representation']
            );
        }

        if (!$res['ok']) {
            $msg = is_array($res['data']) ? (string) ($res['data']['message'] ?? 'Speichern fehlgeschlagen') : 'Speichern fehlgeschlagen';
            send_json(500, ['error' => $msg]);
        }
        send_json(200, ['ok' => true, 'payment' => is_array($res['data']) ? ($res['data'][0] ?? null) : null]);
    }

    // Owner: confirm awaiting payment (cash from trainer or bank transfer)
    if (preg_match('#^/api/admin/payments/([0-9a-fA-F-]+)/confirm$#', $pathname, $m) === 1 && $method === 'POST') {
        $ctx = require_owner();
        $paymentId = $m[1];
        $nowIso = gmdate('Y-m-d\TH:i:s\Z');
        $getRes = SupabaseClient::request('GET', '/rest/v1/member_payments?id=eq.' . rawurlencode($paymentId) . '&limit=1');
        if (!$getRes['ok'] || !is_array($getRes['data']) || empty($getRes['data'][0])) {
            send_json(404, ['error' => 'Zahlung nicht gefunden']);
        }
        $row = $getRes['data'][0];
        $finalAmount = ((float) ($row['amount'] ?? 0)) > 0 ? (float) $row['amount'] : (float) ($row['expected_amount'] ?? 0);
        $upd = SupabaseClient::request(
            'PATCH',
            '/rest/v1/member_payments?id=eq.' . rawurlencode($paymentId),
            [
                'status' => 'paid',
                'amount' => $finalAmount,
                'paid_at' => $row['paid_at'] ?? $nowIso,
                'confirmed_by' => $ctx['user']['id'],
                'confirmed_at' => $nowIso,
                'updated_at' => $nowIso,
            ],
            ['Prefer' => 'return=representation']
        );
        if (!$upd['ok']) {
            send_json(500, ['error' => 'Bestätigung fehlgeschlagen']);
        }
        send_json(200, ['ok' => true]);
    }

    // Owner: reject awaiting payment back to overdue/pending
    if (preg_match('#^/api/admin/payments/([0-9a-fA-F-]+)/reject$#', $pathname, $m) === 1 && $method === 'POST') {
        require_owner();
        $paymentId = $m[1];
        $nowIso = gmdate('Y-m-d\TH:i:s\Z');
        $body = read_json_body();
        $reason = trim((string) ($body['reason'] ?? ''));

        $getRes = SupabaseClient::request('GET', '/rest/v1/member_payments?id=eq.' . rawurlencode($paymentId) . '&limit=1');
        if (!$getRes['ok'] || !is_array($getRes['data']) || empty($getRes['data'][0])) {
            send_json(404, ['error' => 'Zahlung nicht gefunden']);
        }
        $row = $getRes['data'][0];
        $isOverdue = !empty($row['due_date']) && ((string) $row['due_date'] < gmdate('Y-m-d'));
        $prevNotes = trim((string) ($row['notes'] ?? ''));
        $newNotes = $reason !== '' ? trim(($prevNotes !== '' ? $prevNotes . ' | ' : '') . 'Abgelehnt: ' . $reason) : ($prevNotes !== '' ? $prevNotes : null);

        $upd = SupabaseClient::request(
            'PATCH',
            '/rest/v1/member_payments?id=eq.' . rawurlencode($paymentId),
            [
                'status' => $isOverdue ? 'overdue' : 'pending',
                'confirmed_by' => null,
                'confirmed_at' => null,
                'notes' => $newNotes,
                'updated_at' => $nowIso,
            ]
        );
        if (!$upd['ok']) {
            send_json(500, ['error' => 'Ablehnen fehlgeschlagen']);
        }
        send_json(200, ['ok' => true]);
    }

    // Owner: assign or update member tariff (subscription)
    if ($pathname === '/api/admin/subscriptions' && $method === 'POST') {
        require_owner();
        $body = read_json_body();
        $profileId = trim((string) ($body['profile_id'] ?? ''));
        if ($profileId === '') {
            send_json(400, ['error' => 'profile_id fehlt']);
        }
        $category = (string) ($body['category'] ?? 'adults');
        if (!in_array($category, ['students', 'adults', 'kids'], true)) {
            $category = 'adults';
        }
        $duration = (int) ($body['duration_months'] ?? 1);
        if (!in_array($duration, [1, 3, 6, 12], true)) {
            $duration = 1;
        }
        $price = max(0.0, (float) ($body['price_per_month'] ?? 0));
        $status = (string) ($body['status'] ?? 'active');
        if (!in_array($status, ['active', 'paused', 'cancelled', 'expired'], true)) {
            $status = 'active';
        }
        $methodVal = (string) ($body['payment_method'] ?? 'bar');
        if (!in_array($methodVal, ['bar', 'ueberweisung', 'karte', 'sepa'], true)) {
            $methodVal = 'bar';
        }
        $billingDay = max(1, min(28, (int) ($body['billing_day'] ?? 1)));
        $nowIso = gmdate('Y-m-d\TH:i:s\Z');

        $payload = [
            'profile_id' => $profileId,
            'category' => $category,
            'duration_months' => $duration,
            'price_per_month' => $price,
            'start_date' => !empty($body['start_date']) ? (string) $body['start_date'] : gmdate('Y-m-d'),
            'end_date' => !empty($body['end_date']) ? (string) $body['end_date'] : null,
            'status' => $status,
            'payment_method' => $methodVal,
            'billing_day' => $billingDay,
            'notes' => trim((string) ($body['notes'] ?? '')) ?: null,
            'updated_at' => $nowIso,
        ];

        $existingId = trim((string) ($body['id'] ?? ''));
        if ($existingId !== '') {
            $res = SupabaseClient::request('PATCH', '/rest/v1/subscriptions?id=eq.' . rawurlencode($existingId), $payload, ['Prefer' => 'return=representation']);
        } else {
            $res = SupabaseClient::request('POST', '/rest/v1/subscriptions', $payload, ['Prefer' => 'return=representation']);
        }
        if (!$res['ok']) {
            $msg = is_array($res['data']) ? (string) ($res['data']['message'] ?? 'Tarif konnte nicht gespeichert werden') : 'Tarif konnte nicht gespeichert werden';
            send_json(500, ['error' => $msg]);
        }
        send_json(200, ['ok' => true, 'subscription' => is_array($res['data']) ? ($res['data'][0] ?? null) : null]);
    }

    // Staff (coach/trainer/owner): record cash payment received on the mat
    if ($pathname === '/api/staff/cash-payment' && $method === 'POST') {
        $ctx = require_staff();
        $isOwner = SupabaseClient::isOwner($ctx['profile']);
        $body = read_json_body();
        $profileId = trim((string) ($body['profile_id'] ?? ''));
        $amount = (float) ($body['amount'] ?? 0);
        if ($profileId === '' || $amount <= 0) {
            send_json(400, ['error' => 'Mitglied und Betrag > 0 erforderlich.']);
        }
        $year = (int) ($body['year'] ?? gmdate('Y'));
        $month = (int) ($body['month'] ?? gmdate('n'));
        $nowIso = gmdate('Y-m-d\TH:i:s\Z');
        $gym = SupabaseClient::getTbtGym();

        $profRes = SupabaseClient::request('GET', '/rest/v1/profiles?id=eq.' . rawurlencode($profileId) . '&select=full_name&limit=1');
        $memberName = ($profRes['ok'] && is_array($profRes['data']) && !empty($profRes['data'][0]['full_name']))
            ? (string) $profRes['data'][0]['full_name']
            : 'MITGLIED';

        $status = $isOwner ? 'paid' : 'awaiting_confirmation';
        $res = SupabaseClient::request('POST', '/rest/v1/member_payments', [
            'gym_id' => $gym['id'] ?? null,
            'profile_id' => $profileId,
            'year' => $year,
            'month' => $month,
            'payment_type' => 'monthly',
            'expected_amount' => $amount,
            'amount' => $amount,
            'status' => $status,
            'payment_method' => 'bar',
            'reference_code' => tbt_generate_ref_code($year, $month, $memberName),
            'paid_at' => $nowIso,
            'received_by' => $ctx['user']['id'],
            'confirmed_by' => $isOwner ? $ctx['user']['id'] : null,
            'confirmed_at' => $isOwner ? $nowIso : null,
            'notes' => trim((string) ($body['notes'] ?? '')) ?: null,
            'created_by' => $ctx['user']['id'],
            'updated_at' => $nowIso,
        ], ['Prefer' => 'return=representation']);

        if (!$res['ok']) {
            $msg = is_array($res['data']) ? (string) ($res['data']['message'] ?? 'Barzahlung konnte nicht gespeichert werden.') : 'Barzahlung konnte nicht gespeichert werden.';
            send_json(500, ['error' => $msg]);
        }
        send_json(201, ['ok' => true, 'status' => $status]);
    }

    // Create a new member (with optional email or phone for kids/members without email) + single-use invite code
    if ($pathname === '/api/admin/members' && $method === 'POST') {
        require_owner();
        $body = read_json_body();
        $fullName = trim((string) ($body['full_name'] ?? ''));
        $emailRaw = strtolower(trim((string) ($body['email'] ?? '')));
        $phoneRaw = trim((string) ($body['phone'] ?? ''));

        if ($fullName === '') {
            send_json(400, ['error' => 'Name erforderlich']);
        }
        if ($emailRaw === '' && $phoneRaw === '') {
            send_json(400, ['error' => 'Bitte mindestens eine E-Mail-Adresse oder eine Telefonnummer angeben.']);
        }
        if ($emailRaw !== '' && filter_var($emailRaw, FILTER_VALIDATE_EMAIL) === false) {
            send_json(400, ['error' => 'Ungültige E-Mail-Adresse.']);
        }

        $phoneNormalized = null;
        if ($phoneRaw !== '') {
            $digits = preg_replace('/[^\d]/', '', $phoneRaw) ?? '';
            if (strlen($digits) < 6) {
                send_json(400, ['error' => 'Bitte eine gültige Telefonnummer angeben (mind. 6 Ziffern).']);
            }
            $phoneNormalized = $phoneRaw;
        }

        $gym = SupabaseClient::getTbtGym();
        if ($gym === null) {
            send_json(500, ['error' => 'Gym tbt nicht gefunden']);
        }

        $inviteCode = SupabaseClient::generateInviteCode();
        $hasRealEmail = $emailRaw !== '';
        $authEmail = $hasRealEmail
            ? $emailRaw
            : ('member-' . SupabaseClient::uuidv4() . '@' . TBT_INTERNAL_EMAIL_DOMAIN);

        $userMeta = ['full_name' => $fullName];
        if ($phoneNormalized !== null) {
            $userMeta['phone'] = $phoneNormalized;
        }

        $authRes = SupabaseClient::request('POST', '/auth/v1/admin/users', [
            'email' => $authEmail,
            'email_confirm' => true,
            'user_metadata' => $userMeta,
        ]);
        if (!$authRes['ok'] || !is_array($authRes['data']) || empty($authRes['data']['id'])) {
            $msg = is_array($authRes['data']) ? (string) ($authRes['data']['msg'] ?? $authRes['data']['error_description'] ?? 'Auth-User konnte nicht erstellt werden') : 'Auth-User konnte nicht erstellt werden';
            send_json(400, ['error' => $msg]);
        }

        $profileId = (string) $authRes['data']['id'];
        $profileRes = SupabaseClient::request('POST', '/rest/v1/profiles', [
            'id' => $profileId,
            'full_name' => $fullName,
            'email' => $authEmail,
            'phone' => $phoneNormalized,
            'role' => 'member',
            'language' => 'de',
            'gym_id' => $gym['id'],
            'invite_code' => $inviteCode,
        ], ['Prefer' => 'return=representation']);

        if (!$profileRes['ok']) {
            // Rollback auth user so no orphan remains
            SupabaseClient::request('DELETE', '/auth/v1/admin/users/' . rawurlencode($profileId));
            $msg = is_array($profileRes['data']) ? (string) ($profileRes['data']['message'] ?? 'Profil konnte nicht erstellt werden') : 'Profil konnte nicht erstellt werden';
            send_json(500, ['error' => $msg]);
        }

        send_json(201, [
            'ok' => true,
            'profileId' => $profileId,
            'fullName' => $fullName,
            'email' => $hasRealEmail ? $authEmail : null,
            'phone' => $phoneNormalized,
            'inviteCode' => $inviteCode,
            'inviteUrl' => TBT_SITE_URL . '/beitreten?c=' . rawurlencode($inviteCode),
        ]);
    }

    // Regenerate a single-use invite code for an existing member (owner/developer only)
    if (preg_match('#^/api/admin/members/([0-9a-fA-F-]+)/invite$#', $pathname, $m) === 1 && $method === 'POST') {
        require_owner();
        $profileId = $m[1];
        $newCode = SupabaseClient::generateInviteCode();

        $res = SupabaseClient::request(
            'PATCH',
            '/rest/v1/profiles?id=eq.' . rawurlencode($profileId) . '&select=id',
            ['invite_code' => $newCode],
            ['Prefer' => 'return=representation']
        );
        if (!$res['ok'] || !is_array($res['data']) || empty($res['data'][0])) {
            send_json(404, ['error' => 'Profil nicht gefunden']);
        }

        send_json(200, [
            'ok' => true,
            'inviteCode' => $newCode,
            'inviteUrl' => TBT_SITE_URL . '/beitreten?c=' . rawurlencode($newCode),
        ]);
    }

    // Create a new training session (staff only)
    if ($pathname === '/api/admin/sessions' && $method === 'POST') {
        $ctx = require_staff();
        $body = read_json_body();
        $classTypeId = trim((string) ($body['class_type_id'] ?? ''));
        $startsAtRaw = trim((string) ($body['starts_at'] ?? ''));
        if ($classTypeId === '' || $startsAtRaw === '') {
            send_json(400, ['error' => 'Gruppe und Startzeit fehlen.']);
        }
        $startTs = strtotime($startsAtRaw);
        if ($startTs === false) {
            send_json(400, ['error' => 'Ungültige Startzeit.']);
        }
        $durationMin = max(15, (int) ($body['duration_min'] ?? 60));
        $endTs = $startTs + ($durationMin * 60);

        $res = SupabaseClient::request('POST', '/rest/v1/class_sessions', [
            'class_type_id' => $classTypeId,
            'coach_id' => $ctx['user']['id'],
            'starts_at' => gmdate('Y-m-d\TH:i:s\Z', $startTs),
            'ends_at' => gmdate('Y-m-d\TH:i:s\Z', $endTs),
            'capacity' => max(1, (int) ($body['capacity'] ?? 30)),
            'location' => trim((string) ($body['location'] ?? '')) ?: 'Hasnerstraße 76, 1160 Wien',
            'cancelled' => false,
        ], ['Prefer' => 'return=representation']);

        if (!$res['ok'] || !is_array($res['data']) || empty($res['data'][0])) {
            $msg = is_array($res['data']) ? (string) ($res['data']['message'] ?? 'Session konnte nicht erstellt werden.') : 'Session konnte nicht erstellt werden.';
            send_json(500, ['error' => $msg]);
        }

        send_json(201, $res['data'][0]);
    }

    send_json(404, ['error' => 'API route not found']);
}

// ── Route dispatch ──────────────────────────────────────────────────────────
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$rawUri = $_SERVER['REQUEST_URI'] ?? '/';
$pathname = parse_url($rawUri, PHP_URL_PATH) ?: '/';
$pathname = $pathname !== '/' ? rtrim($pathname, '/') : '/';

if (str_starts_with($pathname, '/api/')) {
    handle_api($method, $pathname);
}

$pageRoutes = [
    '/' => 'index.html',
    '/login' => 'login.html',
    '/beitreten' => 'beitreten.html',
    '/dashboard' => 'dashboard.html',
    '/scan' => 'scan.html',
    '/admin' => 'admin.html',
    '/admin/checkin' => 'admin.html',
    '/admin/mitglieder' => 'admin.html',
];

if (isset($pageRoutes[$pathname])) {
    serve_html($pageRoutes[$pathname]);
}

// Return a real 404 for unknown paths / missing assets
http_response_code(404);
header('Content-Type: text/plain; charset=utf-8');
echo 'Not Found';
