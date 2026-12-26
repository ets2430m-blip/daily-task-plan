import { useState } from 'react'
import type { DragEvent } from 'react'

export function useDrag() {
  const [dragging, setDragging] = useState(false)
  const [target, setTarget] = useState<string | null>(null)

  // setTimeout нужен, чтобы браузер успел начать перетаскивание до перерисовки
  const startDrag = () => {
    setTimeout(() => setDragging(true), 0)
  }

  const endDrag = () => {
    setDragging(false)
    setTarget(null)
  }

  const zoneProps = (name: string) => ({
    onDragOver: (e: DragEvent<HTMLElement>) => {
      e.preventDefault()
      setTarget(name)
    },
    onDragLeave: (e: DragEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setTarget(null)
    }
  })

  const zoneClass = (base: string, name: string) =>
    `${base} ${dragging ? 'droppable' : ''} ${target === name ? 'over' : ''}`

  return { startDrag, endDrag, zoneProps, zoneClass }
}

// тип «то, что возвращает useDrag», чтобы не описывать его вручную
export type DragApi = ReturnType<typeof useDrag>