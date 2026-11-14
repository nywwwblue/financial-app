"use client"

import { useState, useEffect } from "react"
import { MobileAppHeader } from "@/components/app/mobile-app-header"
import { MobileBottomNav } from "@/components/app/mobile-bottom-nav"
import { AppHeader } from "@/components/app/app-header"
import { SummaryCards } from "@/components/app/summary-cards"
import { TransactionList } from "@/components/app/transaction-list"
import { TransactionFormDialog } from "@/components/app/transaction-form-dialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import type { Transaction } from "@/lib/types"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { format } from "date-fns"

export default function AppPage() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [viewMode, setViewMode] = useState<"all" | "today" | "month">("all")
  const [filterDate, setFilterDate] = useState<string | undefined>()

  useEffect(() => {
    switch (viewMode) {
      case "today":
        setFilterDate(format(new Date(), "yyyy-MM-dd"))
        break
      case "month":
        setFilterDate(undefined)
        break
      default:
        setFilterDate(undefined)
    }
  }, [viewMode])

  const handleAddTransaction = () => {
    setEditingTransaction(null)
    setDialogOpen(true)
  }

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction)
    setDialogOpen(true)
  }

  const handleSuccess = () => {
    setRefreshTrigger((prev) => prev + 1)
  }

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-8">
      <AppHeader />
      <MobileAppHeader title="ภาพรวม" />
      <main className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <div className="flex justify-end">
          <Button
            onClick={handleAddTransaction}
            size="lg"
            className="fixed bottom-20 right-4 z-40 h-14 w-14 rounded-full shadow-lg lg:static lg:h-11 lg:w-auto lg:rounded-md"
          >
            <Plus className="h-6 w-6 lg:h-5 lg:w-5" />
            <span className="ml-2 hidden lg:inline">เพิ่มรายการ</span>
          </Button>
        </div>

        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all">ทั้งหมด</TabsTrigger>
            <TabsTrigger value="today">วันนี้</TabsTrigger>
            <TabsTrigger value="month">เดือนนี้</TabsTrigger>
          </TabsList>
        </Tabs>

        <SummaryCards refreshTrigger={refreshTrigger} filterDate={viewMode === "today" ? filterDate : undefined} />

        <div className="space-y-3">
          <h3 className="text-base font-semibold">รายการล่าสุด</h3>
          <TransactionList
            onEdit={handleEditTransaction}
            refreshTrigger={refreshTrigger}
            filterDate={viewMode === "today" ? filterDate : undefined}
          />
        </div>

        <TransactionFormDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          transaction={editingTransaction}
          onSuccess={handleSuccess}
        />
      </main>
      <MobileBottomNav />
    </div>
  )
}
