export type MenuRow = {
  id: string
  parent_id?: string | null
  title: string
  path?: string | null
  type: "group" | "item"
  section: string
  roles: string[]
  order_index: number
  icon?: string
  is_active: boolean
  created_at?: string
  updated_at?: string
}
