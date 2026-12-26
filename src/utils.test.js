import { describe, it, expect } from 'vitest'
import { snap, formatTime, formatDuration } from './utils'

describe('snap', () => {
  it('округляет до 5 минут', () => {
    expect(snap(552)).toBe(550)
    expect(snap(553)).toBe(555)
    expect(snap(555)).toBe(555)
  })
})

describe('formatTime', () => {
  it('переводит минуты в формат ЧЧ:ММ', () => {
    expect(formatTime(0)).toBe('00:00')
    expect(formatTime(555)).toBe('09:15')
    expect(formatTime(1439)).toBe('23:59')
  })
})

describe('formatDuration', () => {
  it('показывает часы и минуты', () => {
    expect(formatDuration(90)).toBe('1 ч 30 мин')
    expect(formatDuration(60)).toBe('1 ч')
    expect(formatDuration(45)).toBe('45 мин')
  })
})