import type { Task, Days } from './types'

export const pad = (n: number): string => String(n).padStart(2, '0')

// ===== время =====
export const getNow = (): number => {
  const d = new Date()
  return d.getHours() * 60 + d.getMinutes()
}

export const formatTime = (m: number): string =>
  `${pad(Math.floor(m / 60))}:${pad(m % 60)}`

// 90 -> "1 ч 30 мин", 60 -> "1 ч", 45 -> "45 мин"
export const formatDuration = (m: number): string => {
  const h = Math.floor(m / 60)
  const r = m % 60
  const parts: string[] = []
  if (h > 0) parts.push(`${h} ч`)
  if (r > 0) parts.push(`${r} мин`)
  return parts.length ? parts.join(' ') : '0 мин'
}

// округление до 5 минут
export const snap = (m: number): number => Math.round(m / 5) * 5

// пересекается ли интервал [start, end] с другой задачей на шкале
export const overlaps = (
  list: Task[],
  id: number,
  start: number,
  end: number
): boolean =>
  list.some(other =>
    other.id !== id &&
    other.start !== null &&
    start < other.start + other.minutes &&
    end > other.start
  )

// ===== даты (ключ дня вида "2026-12-21") =====
export const toKey = (d: Date): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const todayKey = (): string => toKey(new Date())

export const shiftDay = (key: string, delta: number): string => {
  const [y, m, d] = key.split('-').map(Number)
  return toKey(new Date(y, m - 1, d + delta))
}

export const formatDate = (key: string): string => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  })
}

// ===== загрузка из localStorage =====
export const loadDays = (): Days => {
  try {
    const saved = JSON.parse(localStorage.getItem('days') ?? 'null') as Days | null
    if (saved) return saved

    // перенос старых данных (раньше задачи хранились без даты)
    const old = JSON.parse(localStorage.getItem('tasks') ?? 'null') as Task[] | null
    if (old) return { [todayKey()]: old }
  } catch {
    return {}
  }
  return {}
}

export const loadTheme = (): 'light' | 'dark' => {
  const saved = localStorage.getItem('theme')
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}