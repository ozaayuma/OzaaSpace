import { WeatherData } from '@/types'

const JAKARTA_LAT = -6.2088
const JAKARTA_LON = 106.8456

const conditionAccentMap: Record<string, { accent: string; accentRgb: string }> = {
  Clear:        { accent: '#ADFF2F', accentRgb: '173, 255, 47' },   // Cyber Lime — terik
  Clouds:       { accent: '#0DF5E3', accentRgb: '13, 245, 227' },   // Neon Teal — mendung
  Rain:         { accent: '#60A5FA', accentRgb: '96, 165, 250' },   // Blue — hujan
  Drizzle:      { accent: '#93C5FD', accentRgb: '147, 197, 253' },  // Light Blue — gerimis
  Thunderstorm: { accent: '#A78BFA', accentRgb: '167, 139, 250' },  // Purple — badai
  Snow:         { accent: '#E0F2FE', accentRgb: '224, 242, 254' },  // Ice White
  Mist:         { accent: '#94A3B8', accentRgb: '148, 163, 184' },  // Gray — kabut
  Haze:         { accent: '#94A3B8', accentRgb: '148, 163, 184' },
  Smoke:        { accent: '#94A3B8', accentRgb: '148, 163, 184' },
  Fog:          { accent: '#94A3B8', accentRgb: '148, 163, 184' },
  Dust:         { accent: '#D97706', accentRgb: '217, 119, 6' },    // Amber — debu
  Sand:         { accent: '#D97706', accentRgb: '217, 119, 6' },
  Ash:          { accent: '#6B7280', accentRgb: '107, 114, 128' },
  Squall:       { accent: '#A78BFA', accentRgb: '167, 139, 250' },
  Tornado:      { accent: '#EF4444', accentRgb: '239, 68, 68' },
}

const DEFAULT_COLORS = { accent: '#0DF5E3', accentRgb: '13, 245, 227' }

export async function fetchWeather(): Promise<WeatherData> {
  const key = process.env.NEXT_PUBLIC_OPENWEATHER_KEY
  if (!key) throw new Error('OpenWeatherMap API key not set')

  const url =
    `https://api.openweathermap.org/data/2.5/weather` +
    `?lat=${JAKARTA_LAT}&lon=${JAKARTA_LON}&appid=${key}&units=metric`

  const res = await fetch(url, { next: { revalidate: 1800 } })
  if (!res.ok) throw new Error(`Weather fetch failed: ${res.status}`)

  const data = await res.json()
  const condition: string = data.weather[0].main
  const colors = conditionAccentMap[condition] ?? DEFAULT_COLORS

  return {
    temp: Math.round(data.main.temp),
    condition,
    description: data.weather[0].description,
    humidity: data.main.humidity,
    windSpeed: Math.round(data.wind.speed * 3.6), // m/s → km/h
    icon: data.weather[0].icon,
    accent: colors.accent,
    accentRgb: colors.accentRgb,
  }
}
