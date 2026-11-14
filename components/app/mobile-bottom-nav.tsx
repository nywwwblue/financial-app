"use client"

import { Home, Wallet, BarChart3, User } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export function MobileBottomNav() {
  const pathname = usePathname()

  const navItems = [
    {
      icon: Home,
      label: "หน้าหลัก",
      href: "/app",
      active: pathname === "/app",
    },
    {
      icon: Wallet,
      label: "งบประมาณ",
      href: "/app/budget",
      active: pathname === "/app/budget",
    },
    {
      icon: BarChart3,
      label: "รายงาน",
      href: "/app/reports",
      active: pathname === "/app/reports",
    },
    {
      icon: User,
      label: "โปรไฟล์",
      href: "/app/profile",
      active: pathname === "/app/profile",
    },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t lg:hidden">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors",
                item.active ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
