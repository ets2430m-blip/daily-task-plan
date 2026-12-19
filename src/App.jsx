import { useState, useEffect, useRef } from 'react'
import './App.css'

const ITEM_H = 36
const HOURS = Array.from({ length: 13 }, (_, i) => i)        // 0..12
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5)  // 0, 5, ... 55

const pad = n => String(n).padStart(2, '0')

const loadTasks = () => {
  try {
    return JSON.parse(localStorage.getItem('tasks')) || []
  } catch {
    return []
  }
}

const formatTime = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`

// округление до 5 минут
const snap = m => Math.round(m / 5) * 5

// пересекается ли интервал [start, end] с другой задачей на шкале
const overlaps = (list, id, start, end) =>
  list.some(other =>
    other.id !== id &&
    other.start !== null &&
    start < other.start + other.minutes &&
    end > other.start
  )

// колесо выбора: прокрутка, стрелки, ввод цифр
function Wheel({ value, options, onChange, label }) {
  const ref = useRef(null)
  const buffer = useRef('')
  const timer = useRef(null)

  // если значение изменилось снаружи (например, «Очистить»), докручиваем колесо
  useEffect(() => {
    const target = options.indexOf(value) * ITEM_H
    if (Math.abs(ref.current.scrollTop - target) >= ITEM_H / 2) {
      ref.current.scrollTop = target
    }
  }, [value, options])

  const handleScroll = () => {
    const index = Math.round(ref.current.scrollTop / ITEM_H)
    const next = options[Math.max(0, Math.min(index, options.length - 1))]
    if (next !== value) onChange(next)
  }

  const handleKeyDown = e => {
    const index = options.indexOf(value)

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      onChange(options[Math.max(0, index - 1)])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      onChange(options[Math.min(options.length - 1, index + 1)])
    } else if (/^\d$/.test(e.key)) {
      // накапливаем набранные цифры, буфер сбрасывается через 0,8 секунды
      clearTimeout(timer.current)
      let typed = buffer.current + e.key
      if (!options.includes(Number(typed))) typed = e.key
      buffer.current = typed
      timer.current = setTimeout(() => { buffer.current = '' }, 800)

      if (options.includes(Number(typed))) onChange(Number(typed))
    }
  }

  return (
    <div className="wheel-col">
      <div
        className="wheel"
        ref={ref}
        tabIndex={0}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
      >
        {options.map(option => (
          <div
            key={option}
            className={option === value ? 'wheel-item selected' : 'wheel-item'}
            onClick={() => onChange(option)}
          >
            {pad(option)}
          </div>
        ))}
      </div>
      <span className="wheel-label">{label}</span>
    </div>
  )
}

function App() {
  const [tasks, setTasks] = useState(loadTasks)

  const [title, setTitle] = useState('')
  const [hh, setHh] = useState(0)
  const [mm, setMm] = useState(30)
  const [color, setColor] = useState('')

  const [message, setMessage] = useState('')
  const [overTrash, setOverTrash] = useState(false)

  const timelineRef = useRef(null)
  const resizingRef = useRef(false)

  // сохраняем задачи при каждом изменении
  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks))
  }, [tasks])

  // при открытии страницы прокручиваем шкалу на 8:00
  useEffect(() => {
    timelineRef.current.scrollTop = 8 * 60
  }, [])

  const showMessage = text => {
    setMessage(text)
    setTimeout(() => setMessage(''), 2000)
  }

  const clearForm = () => {
    setTitle('')
    setHh(0)
    setMm(30)
    setColor('')
  }

  const addTask = () => {
    const duration = hh * 60 + mm

    if (title.trim() === '') return
    if (duration <= 0) return
    if (color === '') return

    const newTask = {
      id: Date.now(),
      title: title.trim(),
      minutes: duration,
      color: color,
      done: false,
      start: null
    }

    setTasks([...tasks, newTask])
    clearForm()
  }

  const deleteTask = id => {
    setTasks(tasks.filter(task => task.id !== id))
  }

  const toggleDone = id => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, done: !task.done } : task
    ))
  }

  // растягивание задачи за верхний или нижний край
  const startResize = (e, task, edge) => {
    e.preventDefault()
    e.stopPropagation()
    resizingRef.current = true

    const startY = e.clientY
    const origStart = task.start
    const origEnd = task.start + task.minutes

    const onMove = ev => {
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

  // сброс на шкалу
  const handleDropToTimeline = e => {
    const id = Number(e.dataTransfer.getData('text/plain'))
    const offset = Number(e.dataTransfer.getData('offset'))
    const task = tasks.find(t => t.id === id)
    if (!task) return

    const rect = e.currentTarget.getBoundingClientRect()
    const y = e.clientY - rect.top + e.currentTarget.scrollTop - offset

    const start = Math.max(0, Math.min(snap(y), 1440 - task.minutes))
    const end = start + task.minutes

    if (overlaps(tasks, id, start, end)) {
      showMessage('Это время уже занято')
      return
    }

    setTasks(tasks.map(t =>
      t.id === id ? { ...t, start: start } : t
    ))
  }

  // сброс обратно в очередь
  const handleDropToQueue = e => {
    const id = Number(e.dataTransfer.getData('text/plain'))
    setTasks(tasks.map(t =>
      t.id === id ? { ...t, start: null, done: false } : t
    ))
  }

  // сброс в корзину
  const handleDropToTrash = e => {
    const id = Number(e.dataTransfer.getData('text/plain'))
    deleteTask(id)
    setOverTrash(false)
  }

  const queue = tasks.filter(task => task.start === null)
  const scheduled = tasks.filter(task => task.start !== null)
  const hours = Array.from({ length: 24 }, (_, i) => i)

  return (
    <div className="layout">
      <aside className="panel form">
        <h2>Новая задача</h2>

        <label>
          Название
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTask()}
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
            <button
              className={color === 'red' ? 'pick red active' : 'pick red'}
              onClick={() => setColor('red')}
            >
              Важно
            </button>
            <button
              className={color === 'yellow' ? 'pick yellow active' : 'pick yellow'}
              onClick={() => setColor('yellow')}
            >
              Средне
            </button>
            <button
              className={color === 'green' ? 'pick green active' : 'pick green'}
              onClick={() => setColor('green')}
            >
              Не спешить
            </button>
          </div>
        </div>

        <div className="actions">
          <button className="primary" onClick={addTask}>Добавить</button>
          <button className="secondary" onClick={clearForm}>Очистить</button>
        </div>
      </aside>

      <main className="panel board">
        {message && <div className="toast">{message}</div>}

        <div
          className="timeline"
          ref={timelineRef}
          onDragOver={e => e.preventDefault()}
          onDrop={handleDropToTimeline}
        >
          {hours.map(hour => (
            <div key={hour} className="hour">
              {hour}:00
            </div>
          ))}

          {scheduled.map(task => (
            <div
              key={task.id}
              className={`task scheduled ${task.color} ${task.done ? 'done' : ''} ${task.minutes < 40 ? 'short' : ''}`}
              style={{ top: task.start, height: task.minutes }}
              draggable
              onDragStart={e => {
                if (resizingRef.current) {
                  e.preventDefault()
                  return
                }
                const rect = e.currentTarget.getBoundingClientRect()
                const offset = e.clientY - rect.top
                e.dataTransfer.setData('text/plain', task.id)
                e.dataTransfer.setData('offset', offset)
              }}
            >
              <div className="resize-handle top" onMouseDown={e => startResize(e, task, 'top')} />

              <span className="task-text">
                {task.title} {formatTime(task.start)}–{formatTime(task.start + task.minutes)}
              </span>
              <span className="task-buttons">
                <button onClick={() => toggleDone(task.id)}>✓</button>
                <button onClick={() => deleteTask(task.id)}>✕</button>
              </span>

              <div className="resize-handle bottom" onMouseDown={e => startResize(e, task, 'bottom')} />
            </div>
          ))}
        </div>

        <div className="queue-col">
          <div
            className="queue"
            onDragOver={e => e.preventDefault()}
            onDrop={handleDropToQueue}
          >
            {queue.length === 0 && (
              <p className="hint">Сюда попадают новые задачи. Можно вернуть сюда задачу со шкалы.</p>
            )}
            {queue.map(task => (
              <div
                key={task.id}
                className={`task ${task.color}`}
                draggable
                onDragStart={e => {
                  e.dataTransfer.setData('text/plain', task.id)
                  e.dataTransfer.setData('offset', 0)
                  e.dataTransfer.setDragImage(e.currentTarget, 0, 0)
                }}
              >
                {task.title} ({task.minutes} мин)
              </div>
            ))}
          </div>

          <div
            className={overTrash ? 'trash over' : 'trash'}
            onDragOver={e => e.preventDefault()}
            onDragEnter={() => setOverTrash(true)}
            onDragLeave={() => setOverTrash(false)}
            onDrop={handleDropToTrash}
          >
            <span>🗑</span>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App