import { redirect } from 'next/navigation'

export default function DashboardPage() {
  // 将主页重定向到隐私检测页面
  redirect('/privacy-check')
}