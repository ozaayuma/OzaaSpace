'use client'
import useSWR from 'swr'
import { supabase } from '@/lib/supabase'
import { Todo } from '@/types'

async function fetchTodos(): Promise<Todo[]> {
  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .order('priority', { ascending: true })
    .limit(10)

  if (error) throw error
  return data as Todo[]
}

export function useTodos() {
  const { data, error, isLoading, mutate } = useSWR<Todo[]>('todos', fetchTodos)

  async function addTodo(text: string) {
    const maxPriority = data ? Math.max(...data.map((t) => t.priority), 0) : 0
    const { error } = await supabase
      .from('todos')
      .insert({ text, priority: maxPriority + 1 })
    if (error) throw error
    mutate()
  }

  async function toggleTodo(id: string, completed: boolean) {
    const { error } = await supabase
      .from('todos')
      .update({ completed: !completed })
      .eq('id', id)
    if (error) throw error
    mutate()
  }

  async function deleteTodo(id: string) {
    const { error } = await supabase.from('todos').delete().eq('id', id)
    if (error) throw error
    mutate()
  }

  return {
    todos: data ?? [],
    isLoading,
    error,
    addTodo,
    toggleTodo,
    deleteTodo,
  }
}
