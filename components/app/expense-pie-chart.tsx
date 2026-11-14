"use client"

import { useEffect, useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Cell, Pie, PieChart, ResponsiveContainer, Legend, Tooltip } from "recharts"
import { endOfMonth, endOfYear, format, startOfMonth, startOfYear } from "date-fns"

interface CategoryExpense {
  name: string
  value: number
  color: string
  icon: string
}

interface CategoryChartMetadata {
  id: string
  name: string
  color: string
  icon: string
}

interface ExpensePieChartProps {
  period: "daily" | "monthly" | "yearly"
  date?: Date
  categoryId?: string // Added categoryId filter
}

export function ExpensePieChart({ period, date = new Date(), categoryId }: ExpensePieChartProps) {
  const supabase = getSupabaseBrowserClient()
  const [data, setData] = useState<CategoryExpense[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [period, date, categoryId])

  const loadData = async () => {
    setLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      let startDate: string
      let endDate: string

      if (period === "daily") {
        startDate = endDate = format(date, "yyyy-MM-dd")
      } else if (period === "monthly") {
        startDate = format(startOfMonth(date), "yyyy-MM-dd")
        endDate = format(endOfMonth(date), "yyyy-MM-dd")
      } else {
        startDate = format(startOfYear(date), "yyyy-MM-dd")
        endDate = format(endOfYear(date), "yyyy-MM-dd")
      }

      let query = supabase
        .from("transactions")
        .select("amount, category_id")
        .eq("user_id", user.id)
        .eq("type", "expense")
        .gte("transaction_date", startDate)
        .lte("transaction_date", endDate)

      if (categoryId && categoryId !== "all") {
        query = query.eq("category_id", categoryId)
      }

      const { data: transactions, error } = await query

      if (error) throw error

      const { data: categories, error: categoriesError } = await supabase
        .from("categories")
        .select("id, name, color, icon")
        .eq("user_id", user.id)

      if (categoriesError) throw categoriesError

      const categoriesById = new Map(
        ((categories || []) as CategoryChartMetadata[]).map((category) => [category.id, category]),
      )
      const categoryMap = new Map<string, CategoryExpense>()

      for (const transaction of transactions || []) {
        const category = transaction.category_id ? categoriesById.get(transaction.category_id) : undefined
        const categoryKey = transaction.category_id || "uncategorized"
        const existing = categoryMap.get(categoryKey)

        if (existing) {
          existing.value += Number(transaction.amount)
        } else {
          categoryMap.set(categoryKey, {
            name: category?.name || "ไม่มีหมวดหมู่",
            value: Number(transaction.amount),
            color: category?.color || "#6b7280",
            icon: category?.icon || "📦",
          })
        }
      }

      const chartData = Array.from(categoryMap.values()).sort((a, b) => b.value - a.value)
      setData(chartData)
    } catch (error) {
      console.error("Error loading chart data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">กำลังโหลด...</CardContent>
      </Card>
    )
  }

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>รายจ่ายตามหมวดหมู่</CardTitle>
        </CardHeader>
        <CardContent className="py-8 text-center text-muted-foreground">
          <p>ไม่มีข้อมูลรายจ่ายในช่วงเวลานี้</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>รายจ่ายตามหมวดหมู่</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => `${value.toLocaleString()} บาท`} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
