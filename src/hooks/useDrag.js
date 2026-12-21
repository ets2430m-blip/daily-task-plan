import { useState } from 'react'

// всё, что связано с подсветкой зон при перетаскивании
export function useDrag() {
  const [dragging, setDragging] = useState(false)
  const [target, setTarget] = useState(null)

  // setTimeout нужен, чтобы браузер успел начать перетаскивание до перерисовки
  const startDrag = () => setTimeout(() => setDragging(true), 0)

  const endDrag = () => {
    setDragging(false)
    setTarget(null)
  }

  const zoneProps = name => ({
    onDragOver: e => {
      e.preventDefault()
      setTarget(name)
    },
    onDragLeave: e => {
      if (!e.currentTarget.contains(e.relatedTarget)) setTarget(null)
    }
  })

  const zoneClass = (base, name) =>
    `${base} ${dragging ? 'droppable' : ''} ${target === name ? 'over' : ''}`

  return { startDrag, endDrag, zoneProps, zoneClass }
}