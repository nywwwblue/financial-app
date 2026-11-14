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
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { Category, Transaction } from "@/lib/types"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Clock, Plus, Tag } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface TransactionFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  transaction?: Transaction | null
  onSuccess: () => void
}

export function TransactionFormDialog({ open, onOpenChange, transaction, onSuccess }: TransactionFormDialogProps) {
  const supabase = getSupabaseBrowserClient()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [type, setType] = useState<"income" | "expense">(transaction?.type || "expense")
  const [categories, setCategories] = useState<Category[]>([])
  const [showAddCategory, setShowAddCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState("")
  const [formData, setFormData] = useState({
    category_id: transaction?.category_id || "",
    amount: transaction?.amount.toString() || "",
    description: transaction?.description || "",
    note: transaction?.note || "",
    transaction_date: transaction?.transaction_date || new Date().toISOString().split("T")[0],
    transaction_time: transaction?.transaction_time || new Date().toTimeString().slice(0, 5),
  })

  useEffect(() => {
    if (open) {
      loadCategories()
    }
  }, [open, type])

  useEffect(() => {
    if (transaction) {
      setType(transaction.type)
      setFormData({
        category_id: transaction.category_id || "",
        amount: transaction.amount.toString(),
        description: transaction.description || "",
        note: transaction.note || "",
        transaction_date: transaction.transaction_date,
        transaction_time: transaction.transaction_time || new Date().toTimeString().slice(0, 5),
      })
    } else {
      const now = new Date()
      setFormData({
        category_id: "",
        amount: "",
        description: "",
        note: "",
        transaction_date: now.toISOString().split("T")[0],
        transaction_time: now.toTimeString().slice(0, 5),
      })
    }
  }, [transaction, open])

  const loadCategories = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase.from("categories").select("*").eq("user_id", user.id).eq("type", type).order("name")

    if (data) setCategories(data)
  }

  const handleAddQuickCategory = async () => {
    if (!newCategoryName.trim()) return

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      const { data, error } = await supabase
        .from("categories")
        .insert([
          {
            user_id: user.id,
            type,
            name: newCategoryName.trim(),
            icon: "📝",
            color: "#3b82f6",
          },
        ])
        .select()
        .single()

      if (error) throw error

      toast({
        title: "สำเร็จ",
        description: "เพิ่มหมวดหมู่เรียบร้อย",
      })

      setNewCategoryName("")
      setShowAddCategory(false)
      loadCategories()

      if (data) {
        setFormData({ ...formData, category_id: data.id })
      }
    } catch (error) {
      console.error("Error adding category:", error)
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถเพิ่มหมวดหมู่ได้",
        variant: "destructive",
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      const payload = {
        user_id: user.id,
        type,
        category_id: formData.category_id || null,
        amount: Number.parseFloat(formData.amount),
        description: formData.description || null,
        note: formData.note || null,
        transaction_date: formData.transaction_date,
        transaction_time: formData.transaction_time,
      }

      if (transaction) {
        const { error } = await supabase.from("transactions").update(payload).eq("id", transaction.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from("transactions").insert([payload])
        if (error) throw error
      }

      toast({
        title: "สำเร็จ",
        description: transaction ? "แก้ไขรายการเรียบร้อย" : "เพิ่มรายการเรียบร้อย",
      })

      onSuccess()
      onOpenChange(false)
    } catch (error) {
      console.error("Error saving transaction:", error)
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถบันทึกรายการได้",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{transaction ? "แก้ไข" : "เพิ่ม"}รายการ</DialogTitle>
            <DialogDescription>{transaction ? "แก้ไข" : "บันทึก"}รายรับหรือรายจ่ายของคุณ</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>ประเภท</Label>
              <Tabs value={type} onValueChange={(v) => setType(v as "income" | "expense")}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger
                    value="expense"
                    disabled={!!transaction}
                    className="data-[state=active]:bg-destructive data-[state=active]:text-white"
                  >
                    รายจ่าย
                  </TabsTrigger>
                  <TabsTrigger
                    value="income"
                    disabled={!!transaction}
                    className="data-[state=active]:bg-green-500 data-[state=active]:text-white"
                  >
                    รายรับ
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">จำนวนเงิน (บาท) *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
                className="text-lg font-semibold"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="category">หมวดหมู่</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAddCategory(!showAddCategory)}
                  className="h-7 gap-1 text-xs"
                >
                  <Plus className="h-3 w-3" />
                  เพิ่มหมวดหมู่
                </Button>
              </div>

              {showAddCategory && (
                <div className="flex gap-2 p-2 bg-muted rounded-lg">
                  <Input
                    placeholder="ชื่อหมวดหมู่ใหม่"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        handleAddQuickCategory()
                      }
                    }}
                  />
                  <Button type="button" onClick={handleAddQuickCategory} size="sm">
                    เพิ่ม
                  </Button>
                </div>
              )}

              <Select
                value={formData.category_id}
                onValueChange={(value) => setFormData({ ...formData, category_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="เลือกหมวดหมู่" />
                </SelectTrigger>
                <SelectContent>
                  {categories.length === 0 ? (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      <Tag className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>ยังไม่มีหมวดหมู่</p>
                      <p className="text-xs">กดปุ่ม "เพิ่มหมวดหมู่" ด้านบน</p>
                    </div>
                  ) : (
                    categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        <span className="flex items-center gap-2">
                          <span>{cat.icon}</span>
                          <span>{cat.name}</span>
                        </span>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">รายละเอียด</Label>
              <Input
                id="description"
                placeholder="เช่น ซื้อของที่ร้าน 7-11"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            {/* Improved note textarea */}
            <div className="space-y-2">
              <Label htmlFor="note">หมายเหตุ (ถ้ามี)</Label>
              <Textarea
                id="note"
                placeholder="บันทึกเพิ่มเติม..."
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="date">วันที่ *</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.transaction_date}
                  onChange={(e) => setFormData({ ...formData, transaction_date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time" className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  เวลา *
                </Label>
                <Input
                  id="time"
                  type="time"
                  value={formData.transaction_time}
                  onChange={(e) => setFormData({ ...formData, transaction_time: e.target.value })}
                  required
                />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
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
