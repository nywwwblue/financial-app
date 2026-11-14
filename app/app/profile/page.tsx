"use client"

import { useState, useEffect } from "react"
import { MobileAppHeader } from "@/components/app/mobile-app-header"
import { MobileBottomNav } from "@/components/app/mobile-bottom-nav"
import { AppHeader } from "@/components/app/app-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { LogOut, User, Mail, Calendar, Bell } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Switch } from "@/components/ui/switch"
import { CategoryManager } from "@/components/app/category-manager"

export default function ProfilePage() {
  const supabase = getSupabaseBrowserClient()
  const router = useRouter()
  const { toast } = useToast()
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [createdAt, setCreatedAt] = useState("")
  const [loading, setLoading] = useState(false)
  const [notificationEnabled, setNotificationEnabled] = useState(true)
  const [notificationTime, setNotificationTime] = useState("20:00")

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    setEmail(user.email || "")
    setCreatedAt(new Date(user.created_at).toLocaleDateString("th-TH"))

    const { data } = await supabase.from("user_profiles").select("*").eq("id", user.id).single()

    if (data) {
      setFullName(data.full_name || "")
      setNotificationEnabled(data.notification_enabled ?? true)
      setNotificationTime(data.notification_time || "20:00")
    }
  }

  const handleUpdateProfile = async () => {
    setLoading(true)
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from("user_profiles")
      .update({
        full_name: fullName,
        notification_enabled: notificationEnabled,
        notification_time: notificationTime,
      })
      .eq("id", user.id)

    setLoading(false)

    if (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถบันทึกข้อมูลได้",
        variant: "destructive",
      })
    } else {
      toast({
        title: "บันทึกสำเร็จ",
        description: "ข้อมูลของคุณถูกบันทึกแล้ว",
      })
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-8">
      <AppHeader />
      <MobileAppHeader title="โปรไฟล์" />
      <main className="mx-auto max-w-4xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-6 lg:py-8">
        <Card>
          <CardHeader>
            <CardTitle>ข้อมูลส่วนตัว</CardTitle>
            <CardDescription>จัดการข้อมูลบัญชีของคุณ</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">ชื่อ-นามสกุล</Label>
              <div className="flex gap-2 items-center">
                <User className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="กรอกชื่อของคุณ"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">อีเมล</Label>
              <div className="flex gap-2 items-center">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <Input id="email" value={email} disabled />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="createdAt">สมาชิกตั้งแต่</Label>
              <div className="flex gap-2 items-center">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <Input id="createdAt" value={createdAt} disabled />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              การแจ้งเตือน
            </CardTitle>
            <CardDescription>ตั้งค่าการแจ้งเตือนให้บันทึกรายรับรายจ่ายประจำวัน</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="notification-enabled">เปิดการแจ้งเตือน</Label>
                <p className="text-sm text-muted-foreground">รับการแจ้งเตือนให้บันทึกรายการทุกวัน</p>
              </div>
              <Switch
                id="notification-enabled"
                checked={notificationEnabled}
                onCheckedChange={setNotificationEnabled}
              />
            </div>

            {notificationEnabled && (
              <div className="space-y-2">
                <Label htmlFor="notification-time">เวลาที่ต้องการรับการแจ้งเตือน</Label>
                <Input
                  id="notification-time"
                  type="time"
                  value={notificationTime}
                  onChange={(e) => setNotificationTime(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">ระบบจะแจ้งเตือนคุณให้บันทึกรายรับรายจ่ายในเวลาที่กำหนด</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>หมวดหมู่</CardTitle>
            <CardDescription>จัดการหมวดหมู่รายรับและรายจ่ายของคุณ</CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryManager />
          </CardContent>
        </Card>

        <div className="flex gap-2">
          <Button onClick={handleUpdateProfile} disabled={loading} className="flex-1">
            {loading ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
          </Button>
          <Button onClick={handleLogout} variant="destructive" className="gap-2">
            <LogOut className="h-4 w-4" />
            ออกจากระบบ
          </Button>
        </div>
      </main>
      <MobileBottomNav />
    </div>
  )
}
