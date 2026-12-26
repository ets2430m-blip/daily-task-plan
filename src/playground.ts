// типы простых значений
const title: string = "Покормить кота"
const minutes: number = 30
const done: boolean = false

// тип массива
const nums: number[] = [1, 2, 3]

// тип параметров и результата функции
const double = (n: number): number => n * 2

// свой тип для объекта: описываем форму задачи
type Task = {
  id: number
  title: string
  minutes: number
  color: 'red' | 'yellow' | 'green'
  done: boolean
  start: number | null
}

const task: Task = {
  id: 1,
  title: "Созвон",
  minutes: 60,
  color: 'red',
  done: false,
  start: null
}

console.log(double(minutes), task.title)