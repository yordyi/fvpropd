import { redirect } from 'next/navigation'

export default function HomePage() {
  // 直接重定向到隐私检测页面
  redirect('/privacy-check')
}