import { LoginForm } from "@/components/login-form"

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-accent/10 to-primary/10">
      {/* 动画背景 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/20 rounded-full blur-3xl animate-pulse delay-700" />
      </div>
      
      {/* Logo 动画 */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-lg blur-xl opacity-75 animate-pulse"></div>
          <div className="relative bg-gradient-to-br from-primary to-accent text-white px-4 py-2 rounded-lg shadow-lg">
            <span className="text-2xl font-bold">FV</span>
            <span className="text-sm ml-1">Pro</span>
          </div>
        </div>
      </div>

      {/* 登录表单 */}
      <LoginForm className="w-full max-w-md relative z-10" />
    </div>
  )
}