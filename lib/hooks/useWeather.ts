'use client'
import useSWR from 'swr'
import { useEffect } from 'react'
import { fetchWeather } from '@/lib/weather'
import { WeatherData } from '@/types'

export function useWeather() {
  const { data, error, isLoading } = useSWR<WeatherData>(
    'weather-jakarta',
    fetchWeather,
    {
      refreshInterval: 1800000, // 30 menit
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    }
  )

  // Update CSS variables saat accent berubah (cuaca berubah)
  useEffect(() => {
    if (data) {
      document.documentElement.style.setProperty('--accent', data.accent)
      document.documentElement.style.setProperty('--accent-rgb', data.accentRgb)
    }
  }, [data?.accent, data?.accentRgb])

  return { weather: data, error, isLoading }
}
