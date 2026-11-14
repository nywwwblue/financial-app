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
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { Category } from "@/lib/types"
import { Plus, Edit, Trash2, Tag } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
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

const EMOJI_OPTIONS = ["💰", "🍔", "🚗", "🏠", "⚡", "🎮", "👕", "💊", "🎓", "🎁", "✈️", "📱", "🛒", "💼", "🎵"]

const COLOR_OPTIONS = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#84cc16",
  "#10b981",
  "#14b8a6",
  "#06b6d4",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#ec4899",
]

export function CategoryManager() {
  const supabase = getSupabaseBrowserClient()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [type, setType] = useState<"income" | "expense">("expense")
  const [categories, setCategories] = useState<Category[]>([])
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    icon: "💰",
    color: "#3b82f6",
  })

  useEffect(() => {
    loadCategories()
  }, [type])

  const loadCategories = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase.from("categories").select("*").eq("user_id", user.id).eq("type", type).order("name")

    if (data) setCategories(data)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      const payload = {
        user_id: user.id,
        type,
        name: formData.name,
        icon: formData.icon,
        color: formData.color,
      }

      if (editingCategory) {
        const { error } = await supabase.from("categories").update(payload).eq("id", editingCategory.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from("categories").insert([payload])
        if (error) throw error
      }

      toast({
        title: "สำเร็จ",
        description: editingCategory ? "แก้ไขหมวดหมู่เรียบร้อย" : "เพิ่มหมวดหมู่เรียบร้อย",
      })

      setOpen(false)
      setEditingCategory(null)
      setFormData({ name: "", icon: "💰", color: "#3b82f6" })
      loadCategories()
    } catch (error) {
      console.error("Error saving category:", error)
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถบันทึกหมวดหมู่ได้",
        variant: "destructive",
      })
    }
  }

  const handleEdit = (category: Category) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      icon: category.icon || "💰",
      color: category.color || "#3b82f6",
    })
    setOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteId) return

    try {
      const { error } = await supabase.from("categories").delete().eq("id", deleteId)
      if (error) throw error

      toast({
        title: "สำเร็จ",
        description: "ลบหมวดหมู่เรียบร้อย",
      })

      loadCategories()
    } catch (error) {
      console.error("Error deleting category:", error)
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถลบหมวดหมู่ได้",
        variant: "destructive",
      })
    } finally {
      setDeleteId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">จัดการหมวดหมู่</h3>
        <Dialog
          open={open}
          onOpenChange={(o) => {
            setOpen(o)
            if (!o) {
              setEditingCategory(null)
              setFormData({ name: "", icon: "💰", color: "#3b82f6" })
            }
          }}
        >
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              เพิ่มหมวดหมู่
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{editingCategory ? "แก้ไข" : "เพิ่ม"}หมวดหมู่</DialogTitle>
                <DialogDescription>สร้างหมวดหมู่ใหม่สำหรับการจัดกลุ่มรายการ</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>ประเภท</Label>
                  <Tabs
                    value={type}
                    onValueChange={(v) => setType(v as "income" | "expense")}
                  >
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger
                        value="expense"
                        disabled={!!editingCategory}
                        className="data-[state=active]:bg-destructive data-[state=active]:text-destructive-foreground"
                      >
                        รายจ่าย
                      </TabsTrigger>
                      <TabsTrigger
                        value="income"
                        disabled={!!editingCategory}
                        className="data-[state=active]:bg-green-500 data-[state=active]:text-white"
                      >
                        รายรับ
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">ชื่อหมวดหมู่</Label>
                  <Input
                    id="name"
                    placeholder="เช่น อาหาร, เงินเดือน..."
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>ไอคอน</Label>
                  <div className="grid grid-cols-5 gap-2">
                    {EMOJI_OPTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setFormData({ ...formData, icon: emoji })}
                        className={`p-2 text-2xl rounded-lg border-2 hover:border-primary transition-colors ${
                          formData.icon === emoji ? "border-primary bg-primary/10" : "border-border"
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>สี</Label>
                  <div className="grid grid-cols-6 gap-2">
                    {COLOR_OPTIONS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFormData({ ...formData, color })}
                        className={`h-10 rounded-lg border-2 hover:scale-110 transition-transform ${
                          formData.color === color ? "border-foreground scale-110" : "border-border"
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  ยกเลิก
                </Button>
                <Button type="submit">บันทึก</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={type} onValueChange={(v) => setType(v as "income" | "expense")}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="expense">รายจ่าย</TabsTrigger>
          <TabsTrigger value="income">รายรับ</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-2 gap-2">
        {categories.map((category) => (
          <Card key={category.id} className="overflow-hidden">
            <CardContent className="p-3">
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-full text-lg"
                  style={{ backgroundColor: category.color + "20" }}
                >
                  {category.icon}
                </div>
                <p className="font-medium text-sm flex-1 truncate">{category.name}</p>
              </div>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={() => handleEdit(category)} className="flex-1 h-7 text-xs">
                  <Edit className="h-3 w-3" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDeleteId(category.id)}
                  className="flex-1 h-7 text-xs text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {categories.length === 0 && (
          <div className="col-span-2 py-8 text-center text-muted-foreground">
            <Tag className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">ยังไม่มีหมวดหมู่</p>
          </div>
        )}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ยืนยันการลบ?</AlertDialogTitle>
            <AlertDialogDescription>การดำเนินการนี้ไม่สามารถย้อนกลับได้ หมวดหมู่นี้จะถูกลบถาวร</AlertDialogDescription>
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
    </div>
  )
}
