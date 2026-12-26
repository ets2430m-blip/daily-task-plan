import { useState, useEffect } from 'react'
import type { DragEvent } from 'react'
import './App.css'

import Topbar from './components/Topbar'
import TaskForm from './components/TaskForm'
import Timeline from './components/Timeline'
import Queue from './components/Queue'
import { useDrag } from './hooks/useDrag'
import { loadDays, loadTheme, todayKey, shiftDay, snap, overlaps } from './utils'
import type { Days, Theme, Task, NewTask, SetTasks } from './types'

function App() {
  const [days, setDays] = useState<Days>(loadDays)
  const [date, setDate] = useState(todayKey)
  const [theme, setTheme] = useState<Theme>(loadTheme)
  const [message, setMessage] = useState('')

  const drag = useDrag()

  // задачи выбранного дня
  const tasks: Task[] = days[date] || []

  // обновляет только выбранный день
  const setTasks: SetTasks = update =>
    setDays(prev => {
      const current = prev[date] || []
      const next = typeof update === 'function' ? update(current) : update
      return { ...prev, [date]: next }
    })

  // сохраняем все дни при каждом изменении
  useEffect(() => {
    localStorage.setItem('days', JSON.stringify(days))
  }, [days])

  // применяем тему и запоминаем выбор
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  const showMessage = (text: string) => {
    setMessage(text)
    setTimeout(() => setMessage(''), 2000)
  }

  // ===== действия с задачами =====
  const addTask = ({ title, minutes, color }: NewTask) => {
    setTasks(prev => [
      ...prev,
      { id: Date.now(), title, minutes, color, done: false, start: null }
    ])
  }

  const deleteTask = (id: number) => {
    setTasks(prev => prev.filter(task => task.id !== id))
  }

  const toggleDone = (id: number) => {
    setTasks(prev => prev.map(task =>
      task.id === id ? { ...task, done: !task.done } : task
    ))
  }

  const renameTask = (id: number, title: string) => {
    setTasks(prev => prev.map(task =>
      task.id === id ? { ...task, title } : task
    ))
  }

  // ===== сброс задач =====
  const handleDropToTimeline = (e: DragEvent<HTMLDivElement>) => {
    drag.endDrag()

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

    setTasks(prev => prev.map(t => (t.id === id ? { ...t, start } : t)))
  }

  const handleDropToQueue = (e: DragEvent<HTMLDivElement>) => {
    drag.endDrag()
    const id = Number(e.dataTransfer.getData('text/plain'))
    setTasks(prev => prev.map(t =>
      t.id === id ? { ...t, start: null, done: false } : t
    ))
  }

  const handleDropToTrash = (e: DragEvent<HTMLDivElement>) => {
    drag.endDrag()
    deleteTask(Number(e.dataTransfer.getData('text/plain')))
  }

  // ===== производные данные =====
  const queue = tasks.filter(task => task.start === null)
  const scheduled = tasks.filter(task => task.start !== null)
  const plannedMinutes = scheduled.reduce((sum, task) => sum + task.minutes, 0)
  const doneCount = tasks.filter(task => task.done).length

  return (
    <div className="app">
      <Topbar
        date={date}
        isToday={date === todayKey()}
        plannedMinutes={plannedMinutes}
        doneCount={doneCount}
        total={tasks.length}
        theme={theme}
        onPrev={() => setDate(shiftDay(date, -1))}
        onNext={() => setDate(shiftDay(date, 1))}
        onToday={() => setDate(todayKey())}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      />

      <div className="layout">
        <TaskForm onAdd={addTask} />

        <main className="panel board">
          {message && <div className="toast">{message}</div>}

          <Timeline
            date={date}
            isToday={date === todayKey()}
            scheduled={scheduled}
            setTasks={setTasks}
            drag={drag}
            onDrop={handleDropToTimeline}
            onToggle={toggleDone}
            onDelete={deleteTask}
            onRename={renameTask}
          />

          <Queue
            queue={queue}
            drag={drag}
            onDropQueue={handleDropToQueue}
            onDropTrash={handleDropToTrash}
            onRename={renameTask}
          />
        </main>
      </div>
    </div>
  )
}

export default App