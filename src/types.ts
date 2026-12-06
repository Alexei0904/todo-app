export type Task = {
    id: string
    title: string
    description: string | null
    due_date: string | null
    due_time: string | null
    parent_id: string | null
    project_id: string | null
    done: boolean
    created_at: string
  }
  
  export type Project = {
    id: string
    name: string
    created_at: string
  }