"use client"

import { Button } from "@workspace/ui/components/button"
import { RefreshCw, Shield, Info, Settings } from "lucide-react"
import Link from "next/link"

interface PrivacyHeaderProps {
  onRefresh: () => void
}

export function PrivacyHeader({ onRefresh }: PrivacyHeaderProps) {
  return (
    <div className="mb-8">
      {/* 顶部导航 */}
      <div className="flex items-center justify-between mb-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg blur-md opacity-75"></div>
            <div className="relative bg-gradient-to-br from-purple-600 to-blue-600 text-white px-3 py-1.5 rounded-lg shadow-lg">
              <span className="text-lg font-bold">FV</span>
              <span className="text-xs ml-0.5">Pro</span>
            </div>
          </div>
          <span className="text-xl font-semibold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Privacy Detector
          </span>
        </Link>
        
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            className="gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            重新检测
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Settings className="h-4 w-4" />
            设置
          </Button>
        </div>
      </div>

      {/* 标题和描述 */}
      <div className="text-center mb-6">
        <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
          隐私安全检测
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          全面检测您的网络隐私安全状态，包括IP地址、WebRTC泄漏、DNS泄漏、浏览器指纹等多项安全指标
        </p>
      </div>

      {/* 功能标签 */}
      <div className="flex flex-wrap gap-2 justify-center">
        {[
          "IP地址检测",
          "WebRTC泄漏",
          "DNS泄漏",
          "浏览器指纹",
          "系统信息",
          "隐私评分"
        ].map((tag) => (
          <span
            key={tag}
            className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full text-sm font-medium"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  )
}