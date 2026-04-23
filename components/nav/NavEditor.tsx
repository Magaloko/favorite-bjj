'use client'

import { useState, useTransition } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Eye, EyeOff, Save, Check } from 'lucide-react'
import type { NavPrefs } from '@/lib/nav/types'

export interface EditorItem {
  key: string
  label: string
  fixed?: boolean
}

export interface EditorCategory {
  key: string
  label: string
  items: EditorItem[]
}

function buildState(categories: EditorCategory[], prefs: NavPrefs) {
  const prefIndexMap = new Map(prefs.map((p, i) => [p.key, i]))
  const visibilityMap = new Map(prefs.map(p => [p.key, p.visible]))

  const orders: Record<string, string[]> = {}
  const visibility: Record<string, boolean> = {}

  for (const cat of categories) {
    const sorted = [...cat.items].sort(
      (a, b) => (prefIndexMap.get(a.key) ?? 999) - (prefIndexMap.get(b.key) ?? 999),
    )
    orders[cat.key] = sorted.map(i => i.key)
    for (const item of cat.items) {
      visibility[item.key] = visibilityMap.get(item.key) ?? true
    }
  }

  return { orders, visibility }
}

function SortableRow({
  item,
  visible,
  onToggle,
}: {
  item: EditorItem
  visible: boolean
  onToggle: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.key,
    disabled: !!item.fixed,
  })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
      }}
      className={`flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5 transition-opacity ${
        !visible && !item.fixed ? 'opacity-50' : ''
      }`}
    >
      <span
        {...attributes}
        {...listeners}
        className={`text-muted-foreground select-none touch-none ${
          item.fixed
            ? 'cursor-default opacity-30'
            : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        <GripVertical size={16} />
      </span>
      <span className="flex-1 text-sm font-medium text-foreground">{item.label}</span>
      {item.fixed ? (
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Fixiert
        </span>
      ) : (
        <button
          onClick={onToggle}
          className="text-muted-foreground transition-colors hover:text-foreground"
          aria-label={visible ? 'Ausblenden' : 'Einblenden'}
        >
          {visible ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>
      )}
    </div>
  )
}

interface NavEditorProps {
  categories: EditorCategory[]
  initialPrefs: NavPrefs
  onSave: (prefs: NavPrefs) => Promise<void>
}

export function NavEditor({ categories, initialPrefs, onSave }: NavEditorProps) {
  const itemMap = new Map(categories.flatMap(c => c.items.map(i => [i.key, i])))

  const [state, setState] = useState(() => buildState(categories, initialPrefs))
  const [saved, setSaved] = useState(false)
  const [pending, startTransition] = useTransition()

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function handleDragEnd(catKey: string, event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setState(prev => {
      const order = prev.orders[catKey]
      const from = order.indexOf(String(active.id))
      const to = order.indexOf(String(over.id))
      return {
        ...prev,
        orders: { ...prev.orders, [catKey]: arrayMove(order, from, to) },
      }
    })
  }

  function toggleVisibility(key: string) {
    if (itemMap.get(key)?.fixed) return
    setState(prev => ({
      ...prev,
      visibility: { ...prev.visibility, [key]: !prev.visibility[key] },
    }))
  }

  function buildPrefs(): NavPrefs {
    return categories.flatMap(cat =>
      (state.orders[cat.key] ?? []).map(key => ({
        key,
        visible: state.visibility[key] ?? true,
      })),
    )
  }

  function handleSave() {
    startTransition(async () => {
      await onSave(buildPrefs())
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    })
  }

  return (
    <div className="space-y-8">
      {categories.map(cat => (
        <div key={cat.key}>
          <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            {cat.label}
          </p>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={e => handleDragEnd(cat.key, e)}
          >
            <SortableContext
              items={state.orders[cat.key] ?? []}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {(state.orders[cat.key] ?? []).map(key => {
                  const item = itemMap.get(key)
                  if (!item) return null
                  return (
                    <SortableRow
                      key={key}
                      item={item}
                      visible={state.visibility[key] ?? true}
                      onToggle={() => toggleVisibility(key)}
                    />
                  )
                })}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      ))}

      <button
        onClick={handleSave}
        disabled={pending}
        className="flex items-center gap-2 bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {saved ? <Check size={16} /> : <Save size={16} />}
        {saved ? 'Gespeichert!' : pending ? 'Speichern…' : 'Speichern'}
      </button>
    </div>
  )
}
