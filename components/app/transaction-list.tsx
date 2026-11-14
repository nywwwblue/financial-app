"use client"

import { useEffect, useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { Transaction } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Edit, Trash2, Calendar } from "lucide-react"
import { format } from "date-fns"
import { th } from "date-fns/locale"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface TransactionListProps {
  onEdit: (transaction: Transaction) => void
  refreshTrigger?: number
  filterDate?: string
}

export function TransactionList({ onEdit, refreshTrigger, filterDate }: TransactionListProps) {
  const supabase = getSupabaseBrowserClient()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  useEffect(() => {
    loadTransactions()
  }, [refreshTrigger, filterDate])

  const loadTransactions = async () => {
    setLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      let query = supabase
        .from("transactions")
        .select(
          `
          *,
          category:categories(*)
        `,
        )
        .eq("user_id", user.id)
        .order("transaction_date", { ascending: false })
        .order("transaction_time", { ascending: false })
        .order("created_at", { ascending: false })

      if (filterDate) {
        query = query.eq("transaction_date", filterDate)
      }

      const { data, error } = await query

      if (error) throw error
      setTransactions(data || [])
    } catch (error) {
      console.error("Error loading transactions:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return

    try {
      const { error } = await supabase.from("transactions").delete().eq("id", deleteId)
      if (error) throw error
      loadTransactions()
    } catch (error) {
      console.error("Error deleting transaction:", error)
    } finally {
      setDeleteId(null)
    }
  }

  const formatTime = (time: string | null | undefined) => {
    if (!time) return ""
    const parts = time.split(":")
    return `${parts[0]}:${parts[1]}`
  }

  const groupedTransactions = transactions.reduce(
    (acc, transaction) => {
      const date = transaction.transaction_date
      if (!acc[date]) {
        acc[date] = []
      }
      acc[date].push(transaction)
      return acc
    },
    {} as Record<string, Transaction[]>,
  )

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">กำลังโหลด...</div>
  }

  if (transactions.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p>ยังไม่มีรายการ</p>
          <p className="text-sm">เพิ่มรายรับหรือรายจ่ายของคุณได้เลย</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="space-y-3">
        {Object.entries(groupedTransactions).map(([date, items]) => {
          const totalIncome = items.filter((t) => t.type === "income").reduce((sum, t) => sum + Number(t.amount), 0)
          const totalExpense = items.filter((t) => t.type === "expense").reduce((sum, t) => sum + Number(t.amount), 0)

          return (
            <Card key={date}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm sm:text-base">
                    {format(new Date(date), "d MMMM yyyy", { locale: th })}
                  </CardTitle>
                  <div className="flex gap-2 sm:gap-3 text-xs sm:text-sm">
                    <span className="text-green-600 font-medium">+{totalIncome.toLocaleString()}</span>
                    <span className="text-red-600 font-medium">-{totalExpense.toLocaleString()}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {items.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-2 sm:p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                      <div
                        className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-lg sm:text-xl shrink-0"
                        style={{ backgroundColor: transaction.category?.color + "20" }}
                      >
                        {transaction.category?.icon || "💰"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate text-sm sm:text-base">
                          {transaction.description || transaction.category?.name || "ไม่มีหมวดหมู่"}
                        </p>
                        <p className="text-xs sm:text-sm text-muted-foreground truncate">
                          {transaction.category?.name}
                          {transaction.transaction_time && ` • ${formatTime(transaction.transaction_time)}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                      <span
                        className={`font-bold text-sm sm:text-base ${transaction.type === "income" ? "text-green-600" : "text-red-600"}`}
                      >
                        {transaction.type === "income" ? "+" : "-"}
                        {Number(transaction.amount).toLocaleString()}
                      </span>
                      <div className="flex gap-0.5 sm:gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onEdit(transaction)}
                          className="h-7 w-7 sm:h-8 sm:w-8"
                        >
                          <Edit className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteId(transaction.id)}
                          className="h-7 w-7 sm:h-8 sm:w-8 text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )
        })}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ยืนยันการลบ?</AlertDialogTitle>
            <AlertDialogDescription>การดำเนินการนี้ไม่สามารถย้อนกลับได้ รายการนี้จะถูกลบถาวร</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              ลบ
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
