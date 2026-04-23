// Aggregation + derived metrics for the owner/developer membership dashboard.
// Pure functions only — data fetching lives in the server component.

export type SubscriptionStatus = 'active' | 'paused' | 'cancelled' | 'expired'
export type SubscriptionCategory = 'students' | 'adults' | 'kids'
export type PaymentMethod = 'sepa' | 'bar' | 'ueberweisung' | 'karte'

export interface SubscriptionRow {
  id: string
  profile_id: string
  category: SubscriptionCategory
  duration_months: number
  price_per_month: number
  start_date: string
  end_date: string | null
  status: SubscriptionStatus
  payment_method: PaymentMethod | null
  member_name: string
  member_email: string | null
}

export interface MembershipKPIs {
  totalMembers: number
  activeMembers: number
  monthlyRevenue: number
  expiringSoon: number
  expiredCount: number
  cancelledCount: number
  pausedCount: number
}

export interface MonthlyRevenuePoint {
  month: string
  revenue: number
}

export interface CategoryCount {
  category: string
  count: number
}

export interface PayTypeCount {
  method: string
  count: number
}

export interface ExpiringRow {
  id: string
  memberName: string
  endDate: string
  daysLeft: number
  monthlyFee: number
}

const DAY_MS = 24 * 60 * 60 * 1000

function daysBetween(a: Date, b: Date): number {
  return Math.ceil((b.getTime() - a.getTime()) / DAY_MS)
}

export function computeKPIs(rows: SubscriptionRow[]): MembershipKPIs {
  const today = new Date()
  const in30 = new Date(today.getTime() + 30 * DAY_MS)
  let monthlyRevenue = 0
  let active = 0, expired = 0, cancelled = 0, paused = 0, expiring = 0

  for (const r of rows) {
    if (r.status === 'active') {
      active++
      monthlyRevenue += Number(r.price_per_month) || 0
      if (r.end_date) {
        const end = new Date(r.end_date)
        if (end >= today && end <= in30) expiring++
      }
    } else if (r.status === 'expired') {
      expired++
    } else if (r.status === 'cancelled') {
      cancelled++
    } else if (r.status === 'paused') {
      paused++
    }
  }

  // Dedupe profile ids for unique member count
  const uniqueMembers = new Set(rows.map(r => r.profile_id)).size

  return {
    totalMembers: uniqueMembers,
    activeMembers: active,
    monthlyRevenue,
    expiringSoon: expiring,
    expiredCount: expired,
    cancelledCount: cancelled,
    pausedCount: paused,
  }
}

/**
 * Approximate monthly revenue trend: sum of price_per_month for subscriptions
 * that were active on the 15th of each month of the current year.
 */
export function computeMonthlyRevenue(rows: SubscriptionRow[], year: number): MonthlyRevenuePoint[] {
  const months = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']
  return months.map((label, i) => {
    const probe = new Date(year, i, 15)
    let revenue = 0
    for (const r of rows) {
      const start = new Date(r.start_date)
      const end = r.end_date ? new Date(r.end_date) : null
      if (start <= probe && (!end || end >= probe) && r.status !== 'cancelled') {
        revenue += Number(r.price_per_month) || 0
      }
    }
    return { month: label, revenue: Math.round(revenue) }
  })
}

export function computeCategoryBreakdown(rows: SubscriptionRow[]): CategoryCount[] {
  const map = new Map<string, number>()
  for (const r of rows) {
    if (r.status === 'active') map.set(r.category, (map.get(r.category) ?? 0) + 1)
  }
  const labels: Record<string, string> = {
    adults: 'Erwachsene',
    students: 'Studenten',
    kids: 'Kids',
  }
  return Array.from(map.entries()).map(([k, v]) => ({ category: labels[k] ?? k, count: v }))
}

export function computePayTypeBreakdown(rows: SubscriptionRow[]): PayTypeCount[] {
  const map = new Map<string, number>()
  for (const r of rows) {
    if (r.status !== 'active') continue
    const key = r.payment_method ?? 'unbekannt'
    map.set(key, (map.get(key) ?? 0) + 1)
  }
  const labels: Record<string, string> = {
    sepa: 'SEPA',
    bar: 'Bar',
    ueberweisung: 'Überweisung',
    karte: 'Karte',
    unbekannt: 'Unbekannt',
  }
  return Array.from(map.entries()).map(([k, v]) => ({ method: labels[k] ?? k, count: v }))
}

export function computeExpiring(rows: SubscriptionRow[], withinDays = 30): ExpiringRow[] {
  const today = new Date()
  const list: ExpiringRow[] = []
  for (const r of rows) {
    if (r.status !== 'active' || !r.end_date) continue
    const end = new Date(r.end_date)
    const diff = daysBetween(today, end)
    if (diff >= 0 && diff <= withinDays) {
      list.push({
        id: r.id,
        memberName: r.member_name,
        endDate: r.end_date,
        daysLeft: diff,
        monthlyFee: Number(r.price_per_month) || 0,
      })
    }
  }
  return list.sort((a, b) => a.daysLeft - b.daysLeft)
}
