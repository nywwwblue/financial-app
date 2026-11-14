"use client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Label } from "@/components/ui/label"

interface ReportFiltersProps {
  period: "daily" | "monthly" | "yearly"
  setPeriod: (period: "daily" | "monthly" | "yearly") => void
  selectedDate: Date
  setSelectedDate: (date: Date) => void
  selectedCategory?: string
  setSelectedCategory?: (category: string) => void
  categories?: Array<{ id: string; name: string; icon?: string }>
}

export function ReportFilters({
  period,
  setPeriod,
  selectedDate,
  setSelectedDate,
  selectedCategory,
  setSelectedCategory,
  categories = [],
}: ReportFiltersProps) {
  const handlePrevious = () => {
    const newDate = new Date(selectedDate)
    if (period === "daily") {
      newDate.setMonth(newDate.getMonth() - 1)
    } else if (period === "monthly") {
      newDate.setFullYear(newDate.getFullYear() - 1)
    } else {
      newDate.setFullYear(newDate.getFullYear() - 1)
    }
    setSelectedDate(newDate)
  }

  const handleNext = () => {
    const newDate = new Date(selectedDate)
    if (period === "daily") {
      newDate.setMonth(newDate.getMonth() + 1)
    } else if (period === "monthly") {
      newDate.setFullYear(newDate.getFullYear() + 1)
    } else {
      newDate.setFullYear(newDate.getFullYear() + 1)
    }
    setSelectedDate(newDate)
  }

  const getDisplayText = () => {
    if (period === "daily") {
      return selectedDate.toLocaleDateString("th-TH", { month: "long", year: "numeric" })
    } else if (period === "monthly") {
      return selectedDate.toLocaleDateString("th-TH", { year: "numeric" })
    }
    return selectedDate.toLocaleDateString("th-TH", { year: "numeric" })
  }

  return (
    <Card>
      <CardContent className="space-y-5 p-4 sm:p-5">
        <div className="mx-auto grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex-1 space-y-2">
            <Label className="text-xs">ช่วงเวลา</Label>
            <Select
              value={period}
              onValueChange={(value) => {
                if (value === "daily" || value === "monthly" || value === "yearly") {
                  setPeriod(value)
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">รายวัน</SelectItem>
                <SelectItem value="monthly">รายเดือน</SelectItem>
                <SelectItem value="yearly">รายปี</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {categories.length > 0 && setSelectedCategory && (
            <div className="flex-1 space-y-2">
              <Label className="text-xs">หมวดหมู่</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="ทั้งหมด" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทั้งหมด</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      <span className="flex items-center gap-2">
                        {cat.icon && <span>{cat.icon}</span>}
                        <span>{cat.name}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="icon" onClick={handlePrevious}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-[180px] text-center font-medium text-sm">{getDisplayText()}</div>
          <Button variant="outline" size="icon" onClick={handleNext}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
