import { useEffect, useRef } from 'react'
import { pad } from '../utils'

const ITEM_H = 36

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

export default Wheel