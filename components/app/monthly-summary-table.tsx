"use client"

import { useEffect, useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  eachMonthOfInterval,
  startOfYear,
  endOfYear,
  format,
  startOfMonth as getStartOfMonth,
  endOfMonth as getEndOfMonth,
} from "date-fns"
import { th } from "date-fns/locale"

interface MonthlySummary {
  month: string
  income: number
  expense: number
  balance: number
}

interface TransactionSummaryRow {
  type: string
  amount: number | string
}

interface MonthlySummaryTableProps {
  year: number
  onYearChange?: (year: number) => void // Added onYearChange callback
}

export function MonthlySummaryTable({ year, onYearChange }: MonthlySummaryTableProps) {
  const supabase = getSupabaseBrowserClient()
  const [data, setData] = useState<MonthlySummary[]>([])
  const [loading, setLoading] = useState(true)
  const currentYear = new Date().getFullYear()

  useEffect(() => {
    loadData()
  }, [year])

  const loadData = async () => {
    setLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const yearDate = new Date(year, 0, 1)
      const months = eachMonthOfInterval({
        start: startOfYear(yearDate),
        end: endOfYear(yearDate),
      })

      const summaries: MonthlySummary[] = []

      for (const month of months) {
        const startDate = getStartOfMonth(month).toISOString().split("T")[0]
        const endDate = getEndOfMonth(month).toISOString().split("T")[0]

        const { data: transactions, error } = await supabase
          .from("transactions")
          .select("type, amount")
          .eq("user_id", user.id)
          .gte("transaction_date", startDate)
          .lte("transaction_date", endDate)

        if (error) throw error

        const transactionRows = (transactions || []) as TransactionSummaryRow[]
        const income = transactionRows
          .filter((t) => t.type === "income")
          .reduce((sum, t) => sum + Number(t.amount), 0)

        const expense = transactionRows
          .filter((t) => t.type === "expense")
          .reduce((sum, t) => sum + Number(t.amount), 0)

        summaries.push({
          month: format(month, "MMMM yyyy", { locale: th }),
          income,
          expense,
          balance: income - expense,
        })
      }

      setData(summaries)
    } catch (error) {
      console.error("Error loading monthly summary:", error)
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

  const totalIncome = data.reduce((sum, m) => sum + m.income, 0)
  const totalExpense = data.reduce((sum, m) => sum + m.expense, 0)
  const totalBalance = totalIncome - totalExpense

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <CardTitle>สรุปรายเดือน</CardTitle>
          {onYearChange && (
            <Select value={year.toString()} onValueChange={(v) => onYearChange(Number.parseInt(v))}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 5 }, (_, i) => currentYear - i).map((y) => (
                  <SelectItem key={y} value={y.toString()}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>เดือน</TableHead>
                <TableHead className="text-right">รายรับ</TableHead>
                <TableHead className="text-right">รายจ่าย</TableHead>
                <TableHead className="text-right">คงเหลือ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium text-sm">{row.month}</TableCell>
                  <TableCell className="text-right text-green-600 text-sm">+{row.income.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-red-600 text-sm">-{row.expense.toLocaleString()}</TableCell>
                  <TableCell
                    className={`text-right font-bold text-sm ${row.balance >= 0 ? "text-primary" : "text-red-600"}`}
                  >
                    {row.balance >= 0 ? "+" : ""}
                    {row.balance.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="bg-muted/50 font-bold">
                <TableCell className="text-sm">รวมทั้งปี</TableCell>
                <TableCell className="text-right text-green-600 text-sm">+{totalIncome.toLocaleString()}</TableCell>
                <TableCell className="text-right text-red-600 text-sm">-{totalExpense.toLocaleString()}</TableCell>
                <TableCell className={`text-right text-sm ${totalBalance >= 0 ? "text-primary" : "text-red-600"}`}>
                  {totalBalance >= 0 ? "+" : ""}
                  {totalBalance.toLocaleString()}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
