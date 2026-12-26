import { useEffect, useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { pad } from '../utils'

const ITEM_H = 36

type WheelProps = {
  value: number
  options: number[]
  onChange: (value: number) => void
  label: string
}

function Wheel({ value, options, onChange, label }: WheelProps) {
  const ref = useRef<HTMLDivElement>(null)
  const buffer = useRef('')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // если значение изменилось снаружи (например, «Очистить»), докручиваем колесо
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const target = options.indexOf(value) * ITEM_H
    if (Math.abs(el.scrollTop - target) >= ITEM_H / 2) {
      el.scrollTop = target
    }
  }, [value, options])

  const handleScroll = () => {
    const el = ref.current
    if (!el) return
    const index = Math.round(el.scrollTop / ITEM_H)
    const next = options[Math.max(0, Math.min(index, options.length - 1))]
    if (next !== value) onChange(next)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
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

export default Wheel