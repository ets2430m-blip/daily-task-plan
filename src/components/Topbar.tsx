import { formatDate, formatDuration } from '../utils'
import type { Theme } from '../types'

type TopbarProps = {
  date: string
  isToday: boolean
  plannedMinutes: number
  doneCount: number
  total: number
  theme: Theme
  onPrev: () => void
  onNext: () => void
  onToday: () => void
  onToggleTheme: () => void
}

function Topbar({
  date, isToday, plannedMinutes, doneCount, total,
  theme, onPrev, onNext, onToday, onToggleTheme
}: TopbarProps) {
  return (
    <header className="topbar">
      <h1>Планировщик дня</h1>

      <div className="day-nav">
        <button onClick={onPrev} title="Вчера">‹</button>
        <span className="day-label">{formatDate(date)}</span>
        <button onClick={onNext} title="Завтра">›</button>
        <button className="today-btn" onClick={onToday} disabled={isToday}>
          Сегодня
        </button>
      </div>

      <p className="summary">
        Запланировано: <b>{formatDuration(plannedMinutes)}</b>
        {' · '}
        Выполнено: <b>{doneCount} из {total}</b>
      </p>

      <button className="theme-btn" onClick={onToggleTheme} title="Сменить тему">
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>
    </header>
  )
}

export default Topbar