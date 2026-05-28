'use client'
import GlassCard from '@/components/ui/GlassCard'
import { useWeather } from '@/lib/hooks/useWeather'

export default function WeatherWidget() {
  const { weather, isLoading, error } = useWeather()

  if (isLoading) {
    return (
      <GlassCard delay={0}>
        <div
          className="animate-pulse rounded-xl h-28"
          style={{ background: 'var(--glass-bg)' }}
        />
      </GlassCard>
    )
  }

  if (error || !weather) {
    return (
      <GlassCard delay={0}>
        <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
          Weather unavailable
        </p>
      </GlassCard>
    )
  }

  return (
    <GlassCard delay={0}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs mb-1" style={{ color: 'var(--text-tertiary)' }}>
            Jakarta, Indonesia
          </p>
          <p className="text-5xl font-light text-accent glow">
            {weather.temp}°
          </p>
          <p
            className="text-sm mt-1 capitalize"
            style={{ color: 'var(--text-secondary)' }}
          >
            {weather.description}
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
          alt={weather.condition}
          className="w-16 h-16 opacity-80"
        />
      </div>

      <div
        className="flex gap-4 mt-4 pt-4 text-xs"
        style={{
          borderTop: '1px solid var(--glass-border)',
          color: 'var(--text-tertiary)',
        }}
      >
        <span>💧 {weather.humidity}%</span>
        <span>💨 {weather.windSpeed} km/h</span>
        <span className="ml-auto text-accent">{weather.condition}</span>
      </div>
    </GlassCard>
  )
}
