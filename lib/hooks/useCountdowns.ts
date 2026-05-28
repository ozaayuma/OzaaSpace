'use client'
import useSWR from 'swr'
import { supabase } from '@/lib/supabase'
import { Countdown, CountdownWithDays } from '@/types'

async function fetchCountdowns(): Promise<Countdown[]> {
  const { data, error } = await supabase
    .from('countdowns')
    .select('*')
    .order('target_date', { ascending: true })

  if (error) throw error
  return data as Countdown[]
}

export function useCountdowns() {
  const { data, error, isLoading, mutate } = useSWR<Countdown[]>(
    'countdowns',
    fetchCountdowns
  )

  async function addCountdown(title: string, targetDate: string) {
    const { error } = await supabase
      .from('countdowns')
      .insert({ title, target_date: targetDate })
    if (error) throw error
    mutate()
  }

  async function deleteCountdown(id: string) {
    const { error } = await supabase.from('countdowns').delete().eq('id', id)
    if (error) throw error
    mutate()
  }

  const countdownsWithDays: CountdownWithDays[] = (data ?? []).map((cd) => {
    const diff = new Date(cd.target_date).getTime() - Date.now()
    const daysLeft = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
    return { ...cd, daysLeft }
  })

  return {
    countdowns: countdownsWithDays,
    isLoading,
    error,
    addCountdown,
    deleteCountdown,
  }
}
