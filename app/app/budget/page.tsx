"use client"

import { useState } from "react"
import { MobileAppHeader } from "@/components/app/mobile-app-header"
import { MobileBottomNav } from "@/components/app/mobile-bottom-nav"
import { AppHeader } from "@/components/app/app-header"
import { BudgetList } from "@/components/app/budget-list"
import { BudgetFormDialog } from "@/components/app/budget-form-dialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import type { Budget } from "@/lib/types"
import { BudgetQuickSetup } from "@/components/app/budget-quick-setup"

export default function BudgetPage() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [hasBudgets, setHasBudgets] = useState<boolean | null>(null)

  const handleAddBudget = () => {
    setEditingBudget(null)
    setDialogOpen(true)
  }

  const handleEditBudget = (budget: Budget) => {
    setEditingBudget(budget)
    setDialogOpen(true)
  }

  const handleSuccess = () => {
    setRefreshTrigger((prev) => prev + 1)
  }

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-8">
      <AppHeader />
      <MobileAppHeader title="งบประมาณ" />
      <main className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <section className="space-y-4">
          {hasBudgets === false && <BudgetQuickSetup onSuccess={handleSuccess} />}
          <div className="flex justify-end">
            <Button
              onClick={handleAddBudget}
              size="lg"
              className="fixed bottom-20 right-4 z-40 h-14 w-14 rounded-full shadow-lg lg:static lg:h-11 lg:w-auto lg:rounded-md"
            >
              <Plus className="h-6 w-6 lg:h-5 lg:w-5" />
              <span className="ml-2 hidden lg:inline">ตั้งงบประมาณ</span>
            </Button>
          </div>
          <BudgetList onEdit={handleEditBudget} refreshTrigger={refreshTrigger} onBudgetsLoaded={setHasBudgets} />
        </section>

        <BudgetFormDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          budget={editingBudget}
          onSuccess={handleSuccess}
        />
      </main>
      <MobileBottomNav />
    </div>
  )
}
