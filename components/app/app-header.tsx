"use client"

import { Bell, LogOut, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { useRouter, usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

export function AppHeader() {
  const supabase = getSupabaseBrowserClient()
  const router = useRouter()
  const pathname = usePathname()
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const [unreadCount, setUnreadCount] = useState(0)
  const [currentUserName, setCurrentUserName] = useState<string>()

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null
    if (savedTheme) {
      setTheme(savedTheme)
      document.documentElement.classList.toggle("dark", savedTheme === "dark")
    }

    loadUserProfile()
    loadUnreadCount()
  }, [])

  const loadUserProfile = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase.from("user_profiles").select("full_name").eq("id", user.id).single()
      if (data) {
        setCurrentUserName(data.full_name || user.email)
      }
    }
  }

  const loadUnreadCount = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from("notifications")
      .select("id", { count: "exact" })
      .eq("user_id", user.id)
      .eq("is_read", false)

    if (!error && data) {
      setUnreadCount(data.length)
    }
  }

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light"
    setTheme(newTheme)
    localStorage.setItem("theme", newTheme)
    document.documentElement.classList.toggle("dark", newTheme === "dark")
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-50 hidden w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 lg:block">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link href="/app" className="shrink-0 text-lg font-bold">
          บันทึกรายรับ-รายจ่าย
        </Link>
        <nav className="flex items-center gap-1">
          <Link href="/app">
            <Button variant={pathname === "/app" ? "default" : "ghost"}>หน้าหลัก</Button>
          </Link>
          <Link href="/app/budget">
            <Button variant={pathname === "/app/budget" ? "default" : "ghost"}>งบประมาณ</Button>
          </Link>
          <Link href="/app/reports">
            <Button variant={pathname === "/app/reports" ? "default" : "ghost"}>รายงาน</Button>
          </Link>
          <Link href="/app/profile">
            <Button variant={pathname === "/app/profile" ? "default" : "ghost"}>โปรไฟล์</Button>
          </Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </Button>
          <Link href="/app/notifications">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">
                  {unreadCount}
                </Badge>
              )}
            </Button>
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="max-w-48 gap-2">
                <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  {currentUserName?.charAt(0).toUpperCase() || "U"}
                </div>
                <span className="truncate">{currentUserName || "ผู้ใช้"}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>บัญชีของฉัน</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                ออกจากระบบ
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
