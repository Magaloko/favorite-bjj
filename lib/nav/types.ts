export type NavPrefItem = { key: string; visible: boolean }
export type NavPrefs = NavPrefItem[]

export function applyPrefsToItems<T extends { key: string }>(
  items: T[],
  prefs: NavPrefs,
): T[] {
  if (!prefs.length) return items
  const prefMap = new Map(prefs.map((p, i) => [p.key, { i, visible: p.visible }]))
  return items
    .filter(item => prefMap.get(item.key)?.visible !== false)
    .sort((a, b) => (prefMap.get(a.key)?.i ?? 999) - (prefMap.get(b.key)?.i ?? 999))
}
