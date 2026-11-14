"use client"

import { useState, useEffect } from "react"
import { MobileAppHeader } from "@/components/app/mobile-app-header"
import { MobileBottomNav } from "@/components/app/mobile-bottom-nav"
import { AppHeader } from "@/components/app/app-header"
import { ExpensePieChart } from "@/components/app/expense-pie-chart"
import { IncomeExpenseBarChart } from "@/components/app/income-expense-bar-chart"
import { MonthlySummaryTable } from "@/components/app/monthly-summary-table"
import { ReportFilters } from "@/components/app/report-filters"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { Category } from "@/lib/types"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function ReportsPage() {
  const supabase = getSupabaseBrowserClient()
  const currentYear = new Date().getFullYear()
  const [period, setPeriod] = useState<"daily" | "monthly" | "yearly">("monthly")
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [selectedYear, setSelectedYear] = useState(currentYear)
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase.from("categories").select("*").eq("user_id", user.id).order("name")

    if (data) setCategories(data)
  }

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-8">
      <AppHeader />
      <MobileAppHeader title="รายงาน" />
      <main className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <ReportFilters
          period={period}
          setPeriod={setPeriod}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          categories={categories}
        />

        <Tabs defaultValue="charts" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="charts">กราฟ</TabsTrigger>
            <TabsTrigger value="table">ตาราง</TabsTrigger>
          </TabsList>
          <TabsContent value="charts" className="space-y-3 sm:space-y-4 mt-3 sm:mt-4">
            <div className="grid gap-3 sm:gap-4 md:gap-6 grid-cols-1 lg:grid-cols-2">
              <IncomeExpenseBarChart period={period} date={selectedDate} categoryId={selectedCategory} />
              <ExpensePieChart period={period} date={selectedDate} categoryId={selectedCategory} />
            </div>
          </TabsContent>
          <TabsContent value="table" className="mt-3 sm:mt-4">
            <MonthlySummaryTable year={selectedYear} onYearChange={setSelectedYear} />
          </TabsContent>
        </Tabs>
      </main>
      <MobileBottomNav />
    </div>
  )
}
