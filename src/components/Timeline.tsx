import { useState, useEffect, useRef } from 'react'
import type { DragEvent, MouseEvent as ReactMouseEvent } from 'react'
import TaskTitle from './TaskTitle'
import { formatTime, getNow, snap, overlaps } from '../utils'
import type { Task, SetTasks } from '../types'
import type { DragApi } from '../hooks/useDrag'

const HOURS_LIST = Array.from({ length: 24 }, (_, i) => i)

type TimelineProps = {
  date: string
  isToday: boolean
  scheduled: Task[]
  setTasks: SetTasks
  drag: DragApi
  onDrop: (e: DragEvent<HTMLDivElement>) => void
  onToggle: (id: number) => void
  onDelete: (id: number) => void
  onRename: (id: number, title: string) => void
}

function Timeline({
  date, isToday, scheduled, setTasks, drag,
  onDrop, onToggle, onDelete, onRename
}: TimelineProps) {
  const { startDrag, endDrag, zoneProps, zoneClass } = drag

  const [now, setNow] = useState(getNow)
  const ref = useRef<HTMLDivElement>(null)
  const resizingRef = useRef(false)

  // красная линия: обновляем текущее время каждые 30 секунд
  useEffect(() => {
    const id = setInterval(() => setNow(getNow()), 30000)
    return () => clearInterval(id)
  }, [])

  // при смене дня: сегодня прокручиваем к текущему времени, иначе на 8:00
  useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = isToday ? Math.max(0, getNow() - 120) : 8 * 60
    }
  }, [date, isToday])

  // растягивание задачи за верхний или нижний край
  const startResize = (
    e: ReactMouseEvent<HTMLDivElement>,
    task: Task,
    edge: 'top' | 'bottom'
  ) => {
    if (task.start === null) return

    e.preventDefault()
    e.stopPropagation()
    resizingRef.current = true

    const startY = e.clientY
    const origStart = task.start
    const origEnd = task.start + task.minutes

    const onMove = (ev: MouseEvent) => {
      const delta = ev.clientY - startY
      let newStart = origStart
      let newEnd = origEnd

      if (edge === 'top') {
        newStart = Math.max(0, Math.min(snap(origStart + delta), origEnd - 5))
      } else {
        newEnd = Math.min(1440, Math.max(snap(origEnd + delta), origStart + 5))
      }

      setTasks(prev => {
        if (overlaps(prev, task.id, newStart, newEnd)) return prev
        return prev.map(t =>
          t.id === task.id ? { ...t, start: newStart, minutes: newEnd - newStart } : t
        )
      })
    }

    const onUp = () => {
      resizingRef.current = false
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  return (
    <div
      className={zoneClass('timeline', 'timeline')}
      ref={ref}
      {...zoneProps('timeline')}
      onDrop={onDrop}
    >
      {HOURS_LIST.map(hour => (
        <div key={hour} className="hour">
          {hour}:00
        </div>
      ))}

      {/* красная линия только на сегодняшнем дне */}
      {isToday && (
        <div className="now-line" style={{ top: now }}>
          <span>{formatTime(now)}</span>
        </div>
      )}

      {scheduled.map(task => {
        // на шкале start всегда число, но TypeScript этого не знает
        if (task.start === null) return null
        const start = task.start

        return (
          <div
            key={task.id}
            className={`task scheduled ${task.color} ${task.done ? 'done' : ''} ${task.minutes < 40 ? 'short' : ''}`}
            style={{ top: start, height: task.minutes }}
            draggable
            onDragStart={e => {
              if (resizingRef.current) {
                e.preventDefault()
                return
              }
              const rect = e.currentTarget.getBoundingClientRect()
              const offset = e.clientY - rect.top
              e.dataTransfer.setData('text/plain', String(task.id))
              e.dataTransfer.setData('offset', String(offset))
              startDrag()
            }}
            onDragEnd={endDrag}
          >
            <div className="resize-handle top" onMouseDown={e => startResize(e, task, 'top')} />

            <span className="task-text">
              <TaskTitle title={task.title} onSave={text => onRename(task.id, text)} />
              {' '}{formatTime(start)}–{formatTime(start + task.minutes)}
            </span>
            <span className="task-buttons">
              <button onClick={() => onToggle(task.id)}>✓</button>
              <button onClick={() => onDelete(task.id)}>✕</button>
            </span>

            <div className="resize-handle bottom" onMouseDown={e => startResize(e, task, 'bottom')} />
          </div>
        )
      })}
    </div>
  )
}

export default Timeline