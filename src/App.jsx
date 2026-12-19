import { useState, useEffect, useRef } from 'react'
import './App.css'

const loadTasks = () => {
  try {
    return JSON.parse(localStorage.getItem('tasks')) || []
  } catch {
    return []
  }
}

const formatTime = m =>
  `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

function App() {
  const [tasks, setTasks] = useState(loadTasks)

  const [title, setTitle] = useState('')
  const [minutes, setMinutes] = useState('')
  const [color, setColor] = useState('')

  const [message, setMessage] = useState('')
  const [overTrash, setOverTrash] = useState(false)

  const timelineRef = useRef(null)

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
    setMinutes('')
    setColor('')
  }

  const addTask = () => {
    const duration = Number(minutes)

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

  // сброс на шкалу
  const handleDropToTimeline = e => {
    const id = Number(e.dataTransfer.getData('text/plain'))
    const offset = Number(e.dataTransfer.getData('offset'))
    const task = tasks.find(t => t.id === id)
    if (!task) return

    const rect = e.currentTarget.getBoundingClientRect()
    const y = e.clientY - rect.top + e.currentTarget.scrollTop - offset

    const start = Math.max(0, Math.min(Math.round(y), 1440 - task.minutes))
    const end = start + task.minutes

    // проверка наложения: пересекается ли с другой задачей на шкале
    const isBusy = tasks.some(other =>
      other.id !== id &&
      other.start !== null &&
      start < other.start + other.minutes &&
      end > other.start
    )

    if (isBusy) {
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

        <label>
          Сколько минут
          <input
            type="number"
            min="1"
            value={minutes}
            onChange={e => setMinutes(e.target.value)}
            placeholder="30"
          />
        </label>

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
              className={`task scheduled ${task.color} ${task.done ? 'done' : ''}`}
              style={{ top: task.start, height: task.minutes }}
              draggable
              onDragStart={e => {
                const rect = e.currentTarget.getBoundingClientRect()
                const offset = e.clientY - rect.top
                e.dataTransfer.setData('text/plain', task.id)
                e.dataTransfer.setData('offset', offset)
              }}
            >
              <span className="task-text">
                {task.title} {formatTime(task.start)}–{formatTime(task.start + task.minutes)}
              </span>
              <span className="task-buttons">
                <button onClick={() => toggleDone(task.id)}>✓</button>
                <button onClick={() => deleteTask(task.id)}>✕</button>
              </span>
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