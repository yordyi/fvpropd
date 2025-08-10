"use client"

import { useEffect, useState } from "react"
import { Shield, Wifi, Globe, Fingerprint, Monitor, Lock } from "lucide-react"

interface PrivacyDetectorProps {
  progress: number
}

export function PrivacyDetector({ progress }: PrivacyDetectorProps) {
  const [currentStep, setCurrentStep] = useState(0)
  
  const steps = [
    { icon: Globe, label: "检测IP地址", color: "text-blue-500" },
    { icon: Wifi, label: "检测WebRTC泄漏", color: "text-purple-500" },
    { icon: Shield, label: "检测DNS泄漏", color: "text-green-500" },
    { icon: Fingerprint, label: "分析浏览器指纹", color: "text-orange-500" },
    { icon: Monitor, label: "收集系统信息", color: "text-pink-500" },
    { icon: Lock, label: "计算隐私评分", color: "text-indigo-500" }
  ]

  useEffect(() => {
    const step = Math.floor((progress / 100) * steps.length)
    setCurrentStep(Math.min(step, steps.length - 1))
  }, [progress, steps.length])

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] py-12">
      {/* 主要动画圆圈 */}
      <div className="relative mb-8">
        <div className="relative w-32 h-32">
          {/* 背景圆圈 */}
          <svg className="w-32 h-32 transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-gray-200 dark:text-gray-700"
            />
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="url(#gradient)"
              strokeWidth="8"
              fill="none"
              strokeDasharray={`${2 * Math.PI * 56}`}
              strokeDashoffset={`${2 * Math.PI * 56 * (1 - progress / 100)}`}
              className="transition-all duration-500 ease-out"
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#3B82F6" />
              </linearGradient>
            </defs>
          </svg>
          
          {/* 中心内容 */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Shield className="w-8 h-8 text-purple-600 mb-1 animate-pulse" />
            <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              {progress}%
            </span>
          </div>
        </div>
        
        {/* 扫描动画效果 */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-40 h-40 border-2 border-purple-500/30 rounded-full animate-ping" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-48 h-48 border-2 border-blue-500/20 rounded-full animate-ping animation-delay-500" />
        </div>
      </div>

      {/* 当前检测步骤 */}
      <div className="text-center mb-8">
        <h3 className="text-lg font-semibold mb-2">正在检测中...</h3>
        <p className="text-muted-foreground">
          {steps[currentStep]?.label || "准备检测"}
        </p>
      </div>

      {/* 检测步骤列表 */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 w-full max-w-4xl">
        {steps.map((step, index) => {
          const Icon = step.icon
          const isActive = index === currentStep
          const isCompleted = index < currentStep
          
          return (
            <div
              key={index}
              className={`flex flex-col items-center p-4 rounded-lg transition-all duration-300 ${
                isActive 
                  ? "bg-purple-100 dark:bg-purple-900/30 scale-105" 
                  : isCompleted 
                  ? "bg-green-50 dark:bg-green-900/20" 
                  : "bg-gray-50 dark:bg-gray-800/50"
              }`}
            >
              <div className={`mb-2 ${isActive ? "animate-bounce" : ""}`}>
                <Icon 
                  className={`w-6 h-6 ${
                    isActive 
                      ? step.color 
                      : isCompleted 
                      ? "text-green-500" 
                      : "text-gray-400"
                  }`} 
                />
              </div>
              <span className={`text-xs text-center ${
                isActive 
                  ? "font-semibold" 
                  : isCompleted 
                  ? "text-green-600 dark:text-green-400" 
                  : "text-muted-foreground"
              }`}>
                {step.label}
              </span>
              {isCompleted && (
                <div className="mt-1">
                  <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* 提示信息 */}
      <div className="mt-8 text-center text-sm text-muted-foreground">
        <p>检测过程完全在本地进行，不会上传任何隐私数据</p>
      </div>
    </div>
  )
}