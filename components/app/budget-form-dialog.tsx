"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { Budget, BudgetPeriod, Category } from "@/lib/types"
import { Slider } from "@/components/ui/slider"

interface BudgetFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  budget?: Budget | null
  onSuccess: () => void
}

export function BudgetFormDialog({ open, onOpenChange, budget, onSuccess }: BudgetFormDialogProps) {
  const supabase = getSupabaseBrowserClient()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [formData, setFormData] = useState({
    category_id: budget?.category_id || "all",
    amount: budget?.amount.toString() || "15000",
    period: budget?.period || "monthly",
    alert_threshold: budget?.alert_threshold || 80,
  })

  useEffect(() => {
    if (open) {
      loadCategories()
    }
  }, [open])

  useEffect(() => {
    if (budget) {
      setFormData({
        category_id: budget.category_id || "all",
        amount: budget.amount.toString(),
        period: budget.period,
        alert_threshold: budget.alert_threshold,
      })
    } else {
      setFormData({
        category_id: "all",
        amount: "15000",
        period: "monthly",
        alert_threshold: 80,
      })
    }
  }, [budget, open])

  const loadCategories = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from("categories")
      .select("*")
      .eq("user_id", user.id)
      .eq("type", "expense")
      .order("name")

    if (data) setCategories(data)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      const startDate = new Date()
      if (formData.period === "monthly") {
        startDate.setDate(1) // First day of month
      }

      const endDate = new Date(startDate)
      if (formData.period === "daily") {
        endDate.setDate(endDate.getDate() + 1)
      } else {
        endDate.setMonth(endDate.getMonth() + 1)
        endDate.setDate(0) // Last day of month
      }

      const payload = {
        user_id: user.id,
        category_id: formData.category_id === "all" ? null : formData.category_id,
        amount: Number.parseFloat(formData.amount),
        period: formData.period as "daily" | "monthly",
        start_date: startDate.toISOString().split("T")[0],
        end_date: endDate.toISOString().split("T")[0],
        alert_threshold: formData.alert_threshold,
        is_active: true,
      }

      if (budget) {
        const { error } = await supabase.from("budgets").update(payload).eq("id", budget.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from("budgets").insert([payload])
        if (error) throw error
      }

      onSuccess()
      onOpenChange(false)
    } catch (error) {
      console.error("Error saving budget:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{budget ? "แก้ไข" : "ตั้ง"}งบประมาณ</DialogTitle>
            <DialogDescription>{budget ? "แก้ไข" : "กำหนด"}งบประมาณรายวันหรือรายเดือนเพื่อควบคุมการใช้จ่าย</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="period">ประเภท</Label>
              <Select
                value={formData.period}
                onValueChange={(value) => {
                  const period: BudgetPeriod = value === "daily" ? "daily" : "monthly"
                  const suggestedAmount = value === "daily" ? "500" : "15000"
                  setFormData({ ...formData, period, amount: budget ? formData.amount : suggestedAmount })
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="เลือกประเภท" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">รายวัน</SelectItem>
                  <SelectItem value="monthly">รายเดือน</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">หมวดหมู่ (ถ้าไม่เลือกจะเป็นงบประมาณรวม)</Label>
              <Select
                value={formData.category_id}
                onValueChange={(value) => setFormData({ ...formData, category_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="งบประมาณรวมทั้งหมด" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">งบประมาณรวมทั้งหมด</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      <span className="flex items-center gap-2">
                        <span>{cat.icon}</span>
                        <span>{cat.name}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">วงเงิน (บาท)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder={formData.period === "daily" ? "500" : "15000"}
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
              />
              <p className="text-xs text-muted-foreground">
                {formData.period === "daily"
                  ? "แนะนำ: 300-800 บาท/วัน สำหรับค่าใช้จ่ายทั่วไป"
                  : "แนะนำ: 9,000-25,000 บาท/เดือน สำหรับค่าใช้จ่ายทั่วไป"}
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="threshold">แจ้งเตือนเมื่อใช้ไป {formData.alert_threshold}%</Label>
              <Slider
                value={[formData.alert_threshold]}
                onValueChange={([value]) => setFormData({ ...formData, alert_threshold: value })}
                max={100}
                step={5}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                จะแจ้งเตือนเมื่อคุณใช้จ่ายถึง {formData.alert_threshold}% ของงบประมาณ
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              ยกเลิก
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "กำลังบันทึก..." : "บันทึก"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
