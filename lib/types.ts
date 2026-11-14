export type TransactionType = "income" | "expense"
export type BudgetPeriod = "daily" | "monthly"
export type NotificationType = "daily_reminder" | "budget_alert" | "budget_exceeded" | "info"

export interface Category {
  id: string
  user_id: string
  name: string
  type: TransactionType
  icon: string
  color: string
  is_default: boolean
  created_at: string
}

export interface Transaction {
  id: string
  user_id: string
  category_id: string | null
  category?: Category
  type: TransactionType
  amount: number
  description: string | null
  note: string | null
  transaction_date: string
  transaction_time?: string // Added time field for recording transaction time
  created_at: string
  updated_at: string
}

export interface Budget {
  id: string
  user_id: string
  category_id: string | null
  category?: Category
  amount: number
  period: BudgetPeriod
  start_date: string
  end_date: string | null
  alert_threshold: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  title: string
  message: string
  is_read: boolean
  related_budget_id: string | null
  created_at: string
}

export interface UserProfile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  theme_preference: "light" | "dark" | "system"
  notification_enabled: boolean // Added notification settings
  notification_time?: string // Added notification time preference
  daily_reminder_time?: string
  created_at: string
  updated_at: string
}
