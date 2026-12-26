import { useState, useRef } from 'react'
import type { KeyboardEvent } from 'react'

type TaskTitleProps = {
  title: string
  onSave: (title: string) => void
}

function TaskTitle({ title, onSave }: TaskTitleProps) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(title)
  const cancelled = useRef(false)

  const start = () => {
    cancelled.current = false
    setValue(title)
    setEditing(true)
  }

  const save = () => {
    const text = value.trim()
    if (!cancelled.current && text !== '' && text !== title) onSave(text)
    setEditing(false)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') save()
    if (e.key === 'Escape') {
      cancelled.current = true
      setEditing(false)
    }
  }

  if (editing) {
    return (
      <input
        className="title-edit"
        value={value}
        autoFocus
        onFocus={e => e.target.select()}
        onChange={e => setValue(e.target.value)}
        onBlur={save}
        onKeyDown={handleKeyDown}
      />
    )
  }

  return (
    <span onDoubleClick={start} title="Двойной клик, чтобы переименовать">
      {title}
    </span>
  )
}

export default TaskTitle