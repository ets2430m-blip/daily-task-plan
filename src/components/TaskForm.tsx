import { useState } from 'react'
import Wheel from './Wheel'
import type { Color, NewTask } from '../types'

const HOURS = Array.from({ length: 13 }, (_, i) => i)        // 0..12
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5)  // 0, 5, ... 55

const COLORS: { id: Color; name: string }[] = [
  { id: 'red', name: 'Важно' },
  { id: 'yellow', name: 'Средне' },
  { id: 'green', name: 'Не спешить' }
]

type TaskFormProps = {
  onAdd: (task: NewTask) => void
}

function TaskForm({ onAdd }: TaskFormProps) {
  const [title, setTitle] = useState('')
  const [hh, setHh] = useState(0)
  const [mm, setMm] = useState(30)
  const [color, setColor] = useState<Color | ''>('')

  const clearForm = () => {
    setTitle('')
    setHh(0)
    setMm(30)
    setColor('')
  }

  const submit = () => {
    const duration = hh * 60 + mm

    if (title.trim() === '') return
    if (duration <= 0) return
    if (color === '') return

    onAdd({ title: title.trim(), minutes: duration, color })
    clearForm()
  }

  return (
    <aside className="panel form">
      <h2>Новая задача</h2>

      <label>
        Название
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && submit()}
          placeholder="Например, покормить кота"
        />
      </label>

      <div className="field">
        <span>Длительность</span>
        <div className="wheels">
          <Wheel value={hh} options={HOURS} onChange={setHh} label="ч" />
          <Wheel value={mm} options={MINUTES} onChange={setMm} label="мин" />
        </div>
      </div>

      <div className="field">
        <span>Важность</span>
        <div className="colors">
          {COLORS.map(c => (
            <button
              key={c.id}
              className={color === c.id ? `pick ${c.id} active` : `pick ${c.id}`}
              onClick={() => setColor(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="actions">
        <button className="primary" onClick={submit}>Добавить</button>
        <button className="secondary" onClick={clearForm}>Очистить</button>
      </div>
    </aside>
  )
}

export default TaskForm