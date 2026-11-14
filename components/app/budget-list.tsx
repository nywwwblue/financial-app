"use client"

import { useEffect, useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { Budget } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Edit, Trash2, AlertCircle } from "lucide-react"
import { Progress } from "@/components/ui/progress"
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
import { Badge } from "@/components/ui/badge"

interface BudgetListProps {
  onEdit: (budget: Budget) => void
  refreshTrigger?: number
  onBudgetsLoaded?: (hasBudgets: boolean) => void
}

export function BudgetList({ onEdit, refreshTrigger, onBudgetsLoaded }: BudgetListProps) {
  const supabase = getSupabaseBrowserClient()
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [spentAmounts, setSpentAmounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  useEffect(() => {
    loadBudgets()
  }, [refreshTrigger])

  const loadBudgets = async () => {
    setLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from("budgets")
        .select(
          `
          *,
          category:categories(*)
        `,
        )
        .eq("user_id", user.id)
        .eq("is_active", true)
        .order("created_at", { ascending: false })

      if (error) throw error
      setBudgets(data || [])

      if (onBudgetsLoaded) {
        onBudgetsLoaded((data || []).length > 0)
      }

      // Calculate spent amounts
      const amounts: Record<string, number> = {}
      for (const budget of data || []) {
        let query = supabase
          .from("transactions")
          .select("amount")
          .eq("user_id", user.id)
          .eq("type", "expense")
          .gte("transaction_date", budget.start_date)

        if (budget.end_date) {
          query = query.lte("transaction_date", budget.end_date)
        }

        if (budget.category_id) {
          query = query.eq("category_id", budget.category_id)
        }

        const { data: transactions } = await query
        const spent = transactions?.reduce((sum: number, t: any) => sum + Number(t.amount), 0) ?? 0
        amounts[budget.id] = spent
      }
      setSpentAmounts(amounts)
    } catch (error) {
      console.error("Error loading budgets:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return

    try {
      const { error } = await supabase.from("budgets").update({ is_active: false }).eq("id", deleteId)
      if (error) throw error
      loadBudgets()
    } catch (error) {
      console.error("Error deleting budget:", error)
    } finally {
      setDeleteId(null)
    }
  }

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">กำลังโหลด...</div>
  }

  if (budgets.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          <AlertCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p>ยังไม่มีงบประมาณ</p>
          <p className="text-sm">ตั้งงบประมาณเพื่อควบคุมการใช้จ่าย</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="space-y-4">
        {budgets.map((budget) => {
          const spent = spentAmounts[budget.id] || 0
          const percentage = Math.min((spent / Number(budget.amount)) * 100, 100)
          const isOverBudget = percentage >= 100
          const isNearLimit = percentage >= budget.alert_threshold && !isOverBudget

          return (
            <Card key={budget.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base">
                        {budget.category ? (
                          <span className="flex items-center gap-2">
                            <span>{budget.category.icon}</span>
                            <span>{budget.category.name}</span>
                          </span>
                        ) : (
                          "งบประมาณรวม"
                        )}
                      </CardTitle>
                      <Badge variant={budget.period === "daily" ? "default" : "secondary"}>
                        {budget.period === "daily" ? "รายวัน" : "รายเดือน"}
                      </Badge>
                      {isOverBudget && (
                        <Badge variant="destructive" className="gap-1">
                          <AlertCircle className="h-3 w-3" />
                          เกินงบ
                        </Badge>
                      )}
                      {isNearLimit && (
                        <Badge variant="outline" className="gap-1 text-orange-600 border-orange-600">
                          <AlertCircle className="h-3 w-3" />
                          ใกล้ถึงงบ
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">วงเงิน {Number(budget.amount).toLocaleString()} บาท</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => onEdit(budget)} className="h-8 w-8">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteId(budget.id)}
                      className="h-8 w-8 text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">ใช้จ่ายไปแล้ว</span>
                    <span className={`font-bold ${isOverBudget ? "text-destructive" : ""}`}>
                      {spent.toLocaleString()} / {Number(budget.amount).toLocaleString()} บาท
                    </span>
                  </div>
                  <Progress
                    value={percentage}
                    className={`h-2 ${isOverBudget ? "[&>div]:bg-destructive" : isNearLimit ? "[&>div]:bg-orange-500" : ""}`}
                  />
                  <p className="text-xs text-muted-foreground text-right">{percentage.toFixed(1)}%</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ยืนยันการลบ?</AlertDialogTitle>
            <AlertDialogDescription>งบประมาณนี้จะถูกปิดใช้งาน คุณสามารถสร้างใหม่ได้ตลอดเวลา</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 text-white hover:bg-red-700 transition-colors"
            >
              ลบ
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
