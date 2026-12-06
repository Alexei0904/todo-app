import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from './supabase'
import type { Project } from './types'

const KEY = ['projects']

export function useProjects() {
  const qc = useQueryClient()
  const refresh = () => qc.invalidateQueries({ queryKey: KEY })

  const query = useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const { data, error } = await supabase.from('projects').select('*').order('created_at')
      if (error) throw error
      return data as Project[]
    },
  })

  const add = useMutation({
    mutationFn: async (name: string) => {
      const { error } = await supabase.from('projects').insert({ name })
      if (error) throw error
    },
    onSuccess: refresh,
  })

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('projects').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      refresh()
      qc.invalidateQueries({ queryKey: ['tasks'] })
    },
  })

  return { projects: query.data ?? [], add, remove }
}