"use client"

import { useEffect, useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowDown, ArrowUp, Wallet } from "lucide-react"

interface TransactionSummaryRow {
  type: string
  amount: number | string
}

interface SummaryCardsProps {
  refreshTrigger?: number
  filterDate?: string
}

export function SummaryCards({ refreshTrigger, filterDate }: SummaryCardsProps) {
  const supabase = getSupabaseBrowserClient()
  const [summary, setSummary] = useState({
    income: 0,
    expense: 0,
    balance: 0,
  })

  useEffect(() => {
    loadSummary()
  }, [refreshTrigger, filterDate])

  const loadSummary = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      let query = supabase.from("transactions").select("type, amount").eq("user_id", user.id)

      if (filterDate) {
        query = query.eq("transaction_date", filterDate)
      }

      const { data, error } = await query

      if (error) throw error

      const transactions = (data || []) as TransactionSummaryRow[]
      const income = transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + Number(t.amount), 0)

      const expense = transactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + Number(t.amount), 0)

      setSummary({
        income,
        expense,
        balance: income - expense,
      })
    } catch (error) {
      console.error("Error loading summary:", error)
    }
  }

  return (
    <div className="grid gap-3 grid-cols-3 md:gap-4">
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-3 pt-3 md:px-6 md:pt-6">
          <CardTitle className="text-xs sm:text-sm font-medium truncate">รายรับ</CardTitle>
          <ArrowUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-600 flex-shrink-0" />
        </CardHeader>
        <CardContent className="px-3 pb-3 md:px-6 md:pb-6">
          <div className="text-base sm:text-2xl font-bold text-green-600 truncate">
            +{summary.income.toLocaleString()}
          </div>
          <p className="text-[10px] sm:text-xs text-muted-foreground">บาท</p>
        </CardContent>
      </Card>
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-3 pt-3 md:px-6 md:pt-6">
          <CardTitle className="text-xs sm:text-sm font-medium truncate">รายจ่าย</CardTitle>
          <ArrowDown className="h-3 w-3 sm:h-4 sm:w-4 text-red-600 flex-shrink-0" />
        </CardHeader>
        <CardContent className="px-3 pb-3 md:px-6 md:pb-6">
          <div className="text-base sm:text-2xl font-bold text-red-600 truncate">
            -{summary.expense.toLocaleString()}
          </div>
          <p className="text-[10px] sm:text-xs text-muted-foreground">บาท</p>
        </CardContent>
      </Card>
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-3 pt-3 md:px-6 md:pt-6">
          <CardTitle className="text-xs sm:text-sm font-medium truncate">คงเหลือ</CardTitle>
          <Wallet className="h-3 w-3 sm:h-4 sm:w-4 text-primary flex-shrink-0" />
        </CardHeader>
        <CardContent className="px-3 pb-3 md:px-6 md:pb-6">
          <div
            className={`text-base sm:text-2xl font-bold truncate ${summary.balance >= 0 ? "text-primary" : "text-red-600"}`}
          >
            {summary.balance >= 0 ? "+" : ""}
            {summary.balance.toLocaleString()}
          </div>
          <p className="text-[10px] sm:text-xs text-muted-foreground">บาท</p>
        </CardContent>
      </Card>
    </div>
  )
}
