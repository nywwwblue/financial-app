import { ResetPasswordForm } from "@/components/auth/reset-password-form"
import { Wallet } from "lucide-react"

export const metadata = {
  title: "รีเซ็ตรหัสผ่าน - ระบบบันทึกรายรับรายจ่าย",
  description: "รีเซ็ตรหัสผ่านของคุณ",
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Wallet className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-muted-foreground">ระบบบันทึกรายรับรายจ่าย</p>
        </div>
        <ResetPasswordForm />
      </div>
    </div>
  )
}
