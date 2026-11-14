"use client"

import { useState } from "react"
import { MobileAppHeader } from "@/components/app/mobile-app-header"
import { MobileBottomNav } from "@/components/app/mobile-bottom-nav"
import { AppHeader } from "@/components/app/app-header"
import { NotificationPanel } from "@/components/app/notification-panel"

export default function NotificationsPage() {
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-8">
      <AppHeader />
      <MobileAppHeader title="การแจ้งเตือน" />
      <main className="mx-auto max-w-4xl px-4 py-5 sm:px-6 sm:py-6 lg:py-8">
        <NotificationPanel refreshTrigger={refreshTrigger} />
      </main>
      <MobileBottomNav />
    </div>
  )
}
