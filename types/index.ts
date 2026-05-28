export interface Todo {
  id: string
  text: string
  completed: boolean
  priority: number
  created_at: string
}

export interface Countdown {
  id: string
  title: string
  target_date: string
  created_at: string
}

export interface CountdownWithDays extends Countdown {
  daysLeft: number
}

export interface WeatherData {
  temp: number
  condition: string
  description: string
  humidity: number
  windSpeed: number
  icon: string
  accent: string
  accentRgb: string
}
