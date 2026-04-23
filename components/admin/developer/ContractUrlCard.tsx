'use client'

import { useState, useTransition } from 'react'
import { FileText, ExternalLink, Check, X, Loader2 } from 'lucide-react'
import { updateContractUrl } from '@/app/actions/developer'

interface ContractUrlCardProps {
  contractUrl: string | null
}

export function ContractUrlCard({ contractUrl }: ContractUrlCardProps) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(contractUrl ?? '')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleEdit() {
    setValue(contractUrl ?? '')
    setEditing(true)
    setSaved(false)
    setError('')
  }

  function handleCancel() {
    setEditing(false)
    setError('')
  }

  function handleSave() {
    const trimmed = value.trim()
    if (trimmed && !trimmed.startsWith('http')) {
      setError('URL muss mit http:// oder https:// beginnen')
      return
    }
    startTransition(async () => {
      const res = await updateContractUrl(trimmed || null)
      if (res.success) {
        setSaved(true)
        setEditing(false)
      } else {
        setError(res.error ?? 'Fehler beim Speichern')
      }
    })
  }

  const displayUrl = contractUrl ?? null

  return (
    <div className="border border-border bg-card p-5">
      {/* Header */}
      <div className="mb-3 flex items-center gap-2">
        <FileText size={16} className="text-orange-500" />
        <span className="text-sm font-black uppercase tracking-wider text-foreground">
          Mitgliedsvertrag
        </span>
        {displayUrl && !editing && (
          <a
            href={displayUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto flex items-center gap-1 text-xs text-primary hover:underline"
          >
            <ExternalLink size={12} /> Öffnen
          </a>
        )}
      </div>

      <p className="mb-3 text-xs text-muted-foreground">
        Hinterlege die URL zum Vertrags-PDF (z.B. Supabase Storage). Der Link
        erscheint im Anmeldeformular und Mitglieder müssen die AGB bestätigen.
      </p>

      {!editing ? (
        <div className="flex items-center gap-2">
          <span className="flex-1 truncate font-mono text-xs text-foreground">
            {displayUrl ? displayUrl : <span className="italic text-muted-foreground">Noch kein Vertrag hinterlegt</span>}
          </span>
          <button
            onClick={handleEdit}
            className="border border-border bg-background px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-foreground hover:bg-accent"
          >
            {displayUrl ? 'Ändern' : 'URL setzen'}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <input
            type="url"
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder="https://..."
            className="w-full border border-border bg-background px-3 py-2 font-mono text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
          />
          {error && <p className="text-xs text-destructive">{error}</p>}
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={isPending}
              className="flex items-center gap-1.5 bg-primary px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-50"
            >
              {isPending ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
              Speichern
            </button>
            <button
              onClick={handleCancel}
              className="flex items-center gap-1.5 border border-border px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-foreground hover:bg-accent"
            >
              <X size={12} /> Abbrechen
            </button>
          </div>
        </div>
      )}

      {saved && (
        <p className="mt-2 flex items-center gap-1 text-xs text-green-600">
          <Check size={12} /> URL gespeichert
        </p>
      )}
    </div>
  )
}
