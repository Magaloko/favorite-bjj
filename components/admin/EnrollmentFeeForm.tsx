'use client'

import { useState } from 'react'
import { updateEnrollmentFee } from '@/app/actions/gym-settings'

interface Props {
  initialValue: number
}

export function EnrollmentFeeForm({ initialValue }: Props) {
  const [fee, setFee] = useState(initialValue)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMsg(null)
    const result = await updateEnrollmentFee(fee)
    setSaving(false)
    setMsg(result.success ? 'Gespeichert.' : (result.error ?? 'Fehler.'))
  }

  return (
    <div className="rounded border border-border bg-card p-4">
      <h3 className="mb-3 text-sm font-bold text-foreground">Anmeldegebühr</h3>
      <form onSubmit={handleSubmit} className="flex items-end gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="enrollment-fee-input" className="text-xs text-muted-foreground">Einmalige Anmeldegebühr (€)</label>
          <input
            id="enrollment-fee-input"
            type="number"
            min={0}
            step={1}
            value={fee}
            onChange={e => setFee(Number(e.target.value))}
            className="w-32 rounded border border-border bg-input px-3 py-2 text-sm text-foreground"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-50"
        >
          {saving ? 'Speichern…' : 'Speichern'}
        </button>
        {msg && <span className="text-xs text-muted-foreground">{msg}</span>}
      </form>
      <p className="mt-2 text-xs text-muted-foreground">
        0 € = wird auf der Website nicht angezeigt
      </p>
    </div>
  )
}
