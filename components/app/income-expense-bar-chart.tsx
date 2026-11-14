"use client"

import { useEffect, useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts"
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  eachMonthOfInterval,
  startOfYear,
  endOfYear,
} from "date-fns"
import { th } from "date-fns/locale"

interface ChartData {
  name: string
  income: number
  expense: number
}

interface IncomeExpenseBarChartProps {
  period: "daily" | "monthly" | "yearly"
  date?: Date
  categoryId?: string // Added categoryId filter
}

export function IncomeExpenseBarChart({ period, date = new Date(), categoryId }: IncomeExpenseBarChartProps) {
  const supabase = getSupabaseBrowserClient()
  const [data, setData] = useState<ChartData[]>([])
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

      let dates: Date[]
      let formatPattern: string

      if (period === "daily") {
        dates = eachDayOfInterval({
          start: startOfMonth(date),
          end: endOfMonth(date),
        })
        formatPattern = "d"
      } else if (period === "monthly") {
        dates = eachMonthOfInterval({
          start: startOfYear(date),
          end: endOfYear(date),
        })
        formatPattern = "MMM"
      } else {
        dates = [startOfYear(date)]
        formatPattern = "yyyy"
      }

      const startDate = format(dates[0], "yyyy-MM-dd")
      const endDate = format(period === "daily" ? dates[dates.length - 1] : endOfYear(date), "yyyy-MM-dd")

      let query = supabase
        .from("transactions")
        .select("transaction_date, type, amount")
        .eq("user_id", user.id)
        .gte("transaction_date", startDate)
        .lte("transaction_date", endDate)

      if (categoryId && categoryId !== "all") {
        query = query.eq("category_id", categoryId)
      }

      const { data: transactions, error } = await query

      if (error) throw error

      const chartData: ChartData[] = dates.map((d) => ({
        name: format(d, formatPattern, { locale: th }),
        income: 0,
        expense: 0,
      }))

      for (const transaction of transactions || []) {
        const [year, month, day] = transaction.transaction_date.split("-").map(Number)
        let index: number

        if (period === "daily") {
          index = day - 1
        } else if (period === "monthly") {
          index = month - 1
        } else {
          index = year === date.getFullYear() ? 0 : -1
        }

        if (index >= 0 && index < chartData.length) {
          if (transaction.type === "income") {
            chartData[index].income += Number(transaction.amount)
          } else {
            chartData[index].expense += Number(transaction.amount)
          }
        }
      }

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

  return (
    <Card>
      <CardHeader>
        <CardTitle>รายรับ-รายจ่าย</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip formatter={(value: number) => `${value.toLocaleString()} บาท`} />
            <Legend />
            <Bar dataKey="income" fill="#10b981" name="รายรับ" />
            <Bar dataKey="expense" fill="#ef4444" name="รายจ่าย" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
