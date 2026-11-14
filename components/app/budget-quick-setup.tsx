"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Check, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"

interface BudgetTemplate {
  name: string
  description: string
  daily?: number
  monthly?: number
  category?: string
  icon: string
}

const BUDGET_TEMPLATES: BudgetTemplate[] = [
  {
    name: "ประหยัด",
    description: "เหมาะสำหรับผู้ที่ต้องการควบคุมค่าใช้จ่ายแน่นหนา",
    daily: 300,
    monthly: 9000,
    icon: "💰",
  },
  {
    name: "ปานกลาง",
    description: "เหมาะสำหรับการใช้จ่ายทั่วไป",
    daily: 500,
    monthly: 15000,
    icon: "💳",
  },
  {
    name: "ยืดหยุ่น",
    description: "เหมาะสำหรับผู้ที่มีรายได้ดี",
    daily: 800,
    monthly: 25000,
    icon: "💎",
  },
]

interface BudgetQuickSetupProps {
  onSuccess: () => void
}

export function BudgetQuickSetup({ onSuccess }: BudgetQuickSetupProps) {
  const supabase = getSupabaseBrowserClient()
  const [selectedTemplate, setSelectedTemplate] = useState<BudgetTemplate | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSetup = async () => {
    if (!selectedTemplate) return
    setLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      const budgets = []

      // Daily budget
      if (selectedTemplate.daily) {
        const today = new Date()
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)

        budgets.push({
          user_id: user.id,
          category_id: null,
          amount: selectedTemplate.daily,
          period: "daily",
          start_date: today.toISOString().split("T")[0],
          end_date: tomorrow.toISOString().split("T")[0],
          alert_threshold: 80,
          is_active: true,
        })
      }

      // Monthly budget
      if (selectedTemplate.monthly) {
        const startDate = new Date()
        startDate.setDate(1)
        const endDate = new Date(startDate)
        endDate.setMonth(endDate.getMonth() + 1)
        endDate.setDate(0)

        budgets.push({
          user_id: user.id,
          category_id: null,
          amount: selectedTemplate.monthly,
          period: "monthly",
          start_date: startDate.toISOString().split("T")[0],
          end_date: endDate.toISOString().split("T")[0],
          alert_threshold: 80,
          is_active: true,
        })
      }

      const { error } = await supabase.from("budgets").insert(budgets)
      if (error) throw error

      onSuccess()
    } catch (error) {
      console.error("Error setting up budget:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="border-dashed">
      <CardHeader>
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <CardTitle>ตั้งงบประมาณอย่างรวดเร็ว</CardTitle>
        </div>
        <CardDescription>เลือกแพ็กเกจงบประมาณที่เหมาะกับคุณ</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3">
          {BUDGET_TEMPLATES.map((template) => (
            <button
              key={template.name}
              type="button"
              onClick={() => setSelectedTemplate(template)}
              className={cn(
                "relative flex items-start gap-3 rounded-lg border-2 p-4 text-left transition-all hover:bg-accent",
                selectedTemplate?.name === template.name ? "border-primary bg-accent" : "border-border",
              )}
            >
              <div className="text-2xl">{template.icon}</div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium">{template.name}</p>
                  {selectedTemplate?.name === template.name && <Check className="h-4 w-4 text-primary" />}
                </div>
                <p className="text-sm text-muted-foreground">{template.description}</p>
                <div className="flex gap-2 mt-2">
                  {template.daily && (
                    <Badge variant="secondary" className="text-xs">
                      รายวัน {template.daily.toLocaleString()} บาท
                    </Badge>
                  )}
                  {template.monthly && (
                    <Badge variant="secondary" className="text-xs">
                      รายเดือน {template.monthly.toLocaleString()} บาท
                    </Badge>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <Button onClick={handleSetup} disabled={!selectedTemplate || loading} className="flex-1" size="lg">
            {loading ? "กำลังตั้งค่า..." : "ตั้งงบประมาณแพ็กเกจนี้"}
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground">คุณสามารถแก้ไขหรือเพิ่มงบประมาณเองได้ภายหลัง</p>
      </CardContent>
    </Card>
  )
}
