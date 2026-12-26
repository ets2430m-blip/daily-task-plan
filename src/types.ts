export type Color = 'red' | 'yellow' | 'green'

export type Task = {
  id: number
  title: string
  minutes: number
  color: Color
  done: boolean
  start: number | null
}

// все дни: ключ это дата "2026-12-21", значение это массив задач
export type Days = Record<string, Task[]>

export type Theme = 'light' | 'dark'

// то, что приходит из формы: id, done и start добавляет App
export type NewTask = Pick<Task, 'title' | 'minutes' | 'color'>

// setTasks принимает и новый массив, и функцию «было → стало»
export type SetTasks = (update: Task[] | ((prev: Task[]) => Task[])) => void