import type { NotificationEvent } from './events'
import { formatEvent } from './events'
import { sendEmail } from './email'
import { sendTelegram } from './telegram'
import { sendTelegramToMember } from '@/lib/bot/member-notify'
import { getNotificationSettings } from '@/lib/notification-settings.server'

export type { NotificationEvent } from './events'

export interface NotifyOptions {
  /**
   * If set, also push the Telegram-formatted message to this member's linked
   * bot chat (best-effort; no-op if they haven't linked). Fires in parallel
   * with the existing admin Telegram + email fan-out.
   */
  targetProfileId?: string
  /**
   * If true, bypass the notification_settings gate (e.g. for direct
   * member-targeted messages like reminders that should always fire).
   */
  bypassSettings?: boolean
}

export async function notify(
  event: NotificationEvent,
  options?: NotifyOptions,
): Promise<void> {
  const formatted = formatEvent(event)
  const tasks: Promise<unknown>[] = []

  if (options?.bypassSettings) {
    // Always send both channels (e.g. per-member reminder)
    tasks.push(sendEmail(formatted), sendTelegram(formatted))
  } else {
    // Check which channels are enabled for this event type
    const settings = await getNotificationSettings()
    const channelConfig = settings[event.type as keyof typeof settings]

    if (channelConfig?.email    !== false) tasks.push(sendEmail(formatted))
    if (channelConfig?.telegram !== false) tasks.push(sendTelegram(formatted))
  }

  if (options?.targetProfileId) {
    tasks.push(
      sendTelegramToMember(options.targetProfileId, formatted.telegramMarkdown, {
        parseMode: 'MarkdownV2',
      }),
    )
  }

  if (tasks.length > 0) {
    await Promise.allSettled(tasks)
  }
}
