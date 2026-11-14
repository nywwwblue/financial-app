import { UpdatePasswordForm } from "@/components/auth/update-password-form"
import { Wallet } from "lucide-react"

export const metadata = {
  title: "ตั้งรหัสผ่านใหม่ - ระบบบันทึกรายรับรายจ่าย",
  description: "ตั้งรหัสผ่านใหม่ของคุณ",
}

export default function UpdatePasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Wallet className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-muted-foreground">ระบบบันทึกรายรับรายจ่าย</p>
        </div>
        <UpdatePasswordForm />
      </div>
    </div>
  )
}
