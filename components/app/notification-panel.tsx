"use client"

import { useEffect, useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { Notification } from "@/lib/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Bell, Check, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface NotificationPanelProps {
  refreshTrigger?: number
  onUnreadCountChange?: (count: number) => void
}

export function NotificationPanel({ refreshTrigger, onUnreadCountChange }: NotificationPanelProps) {
  const supabase = getSupabaseBrowserClient()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadNotifications()
  }, [refreshTrigger])

  const loadNotifications = async () => {
    setLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20)

      if (error) throw error
      const loadedNotifications = (data || []) as Notification[]
      setNotifications(loadedNotifications)

      const unreadCount = loadedNotifications.filter((n) => !n.is_read).length
      onUnreadCountChange?.(unreadCount)
    } catch (error) {
      console.error("Error loading notifications:", error)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id: string) => {
    try {
      const { error } = await supabase.from("notifications").update({ is_read: true }).eq("id", id)
      if (error) throw error
      loadNotifications()
    } catch (error) {
      console.error("Error marking notification as read:", error)
    }
  }

  const markAllAsRead = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { error } = await supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id)
      if (error) throw error
      loadNotifications()
    } catch (error) {
      console.error("Error marking all as read:", error)
    }
  }

  const deleteNotification = async (id: string) => {
    try {
      const { error } = await supabase.from("notifications").delete().eq("id", id)
      if (error) throw error
      loadNotifications()
    } catch (error) {
      console.error("Error deleting notification:", error)
    }
  }

  const getTypeColor = (type: Notification["type"]) => {
    switch (type) {
      case "budget_exceeded":
        return "destructive"
      case "budget_alert":
        return "outline"
      case "daily_reminder":
        return "secondary"
      default:
        return "default"
    }
  }

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">กำลังโหลด...</div>
  }

  const unreadNotifications = notifications.filter((n) => !n.is_read)
  const readNotifications = notifications.filter((n) => n.is_read)

  return (
    <div className="space-y-4">
      {unreadNotifications.length > 0 && (
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">การแจ้งเตือนใหม่</h3>
          <Button variant="ghost" size="sm" onClick={markAllAsRead}>
            <Check className="h-4 w-4 mr-1" />
            อ่านทั้งหมด
          </Button>
        </div>
      )}

      {unreadNotifications.length === 0 && readNotifications.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            <Bell className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>ไม่มีการแจ้งเตือน</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {unreadNotifications.map((notification) => (
            <Card key={notification.id} className="border-2 border-primary/50">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant={getTypeColor(notification.type)}>{notification.title}</Badge>
                      <Badge variant="secondary">ใหม่</Badge>
                    </div>
                    <p className="text-sm">{notification.message}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(notification.created_at).toLocaleString("th-TH")}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => markAsRead(notification.id)} className="h-8 w-8">
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteNotification(notification.id)}
                      className="h-8 w-8 text-muted-foreground"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {readNotifications.length > 0 && (
            <>
              <h3 className="text-sm font-medium text-muted-foreground pt-4">อ่านแล้ว</h3>
              {readNotifications.map((notification) => (
                <Card key={notification.id} className="opacity-60">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 space-y-1">
                        <Badge variant={getTypeColor(notification.type)}>{notification.title}</Badge>
                        <p className="text-sm">{notification.message}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(notification.created_at).toLocaleString("th-TH")}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteNotification(notification.id)}
                        className="h-8 w-8 text-muted-foreground"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
