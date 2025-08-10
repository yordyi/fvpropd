"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Progress } from "@workspace/ui/components/progress"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Badge } from "@workspace/ui/components/badge"
import { Alert, AlertDescription } from "@workspace/ui/components/alert"
import { Shield, Wifi, Globe, Fingerprint, Monitor, Lock, CheckCircle2, Clock } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

interface PrivacyScannerProps {
  progress: number
  currentStep: string
}

const scanSteps = [
  { id: "ip", icon: Globe, label: "IP地址检测", description: "检测公网和本地IP" },
  { id: "webrtc", icon: Wifi, label: "WebRTC检测", description: "检查WebRTC泄漏" },
  { id: "dns", icon: Shield, label: "DNS检测", description: "分析DNS配置" },
  { id: "fingerprint", icon: Fingerprint, label: "浏览器指纹", description: "收集设备特征" },
  { id: "system", icon: Monitor, label: "系统信息", description: "获取系统详情" },
  { id: "score", icon: Lock, label: "计算评分", description: "综合安全评估" }
]

export function PrivacyScanner({ progress, currentStep }: PrivacyScannerProps) {
  const currentStepIndex = scanSteps.findIndex(step => step.id === currentStep)
  
  return (
    <div className="space-y-6">
      {/* 主进度卡片 */}
      <Card className="border-2">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-950 dark:to-purple-950 flex items-center justify-center">
              <Shield className="w-12 h-12 text-violet-600 animate-pulse" />
            </div>
            <Badge 
              className="absolute -bottom-2 left-1/2 -translate-x-1/2"
              variant={progress === 100 ? "default" : "secondary"}
            >
              {progress}%
            </Badge>
          </div>
          <CardTitle>正在进行隐私安全检测</CardTitle>
          <CardDescription>
            {scanSteps[currentStepIndex]?.description || "准备开始检测..."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={progress} className="h-2" />
          
          {/* 当前检测项 */}
          <Alert className="border-violet-200 bg-violet-50/50 dark:border-violet-800 dark:bg-violet-950/30">
            <Clock className="h-4 w-4" />
            <AlertDescription>
              正在执行: <span className="font-medium">{scanSteps[currentStepIndex]?.label}</span>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* 检测步骤列表 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {scanSteps.map((step, index) => {
          const Icon = step.icon
          const isCompleted = index < currentStepIndex
          const isCurrent = index === currentStepIndex
          const isPending = index > currentStepIndex
          
          return (
            <Card 
              key={step.id}
              className={cn(
                "transition-all duration-300",
                isCurrent && "border-violet-500 shadow-lg scale-105",
                isCompleted && "border-green-500 bg-green-50/50 dark:bg-green-950/20",
                isPending && "opacity-60"
              )}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "p-2 rounded-lg transition-colors",
                    isCompleted && "bg-green-100 dark:bg-green-900/50",
                    isCurrent && "bg-violet-100 dark:bg-violet-900/50",
                    isPending && "bg-gray-100 dark:bg-gray-800"
                  )}>
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    ) : (
                      <Icon className={cn(
                        "w-5 h-5",
                        isCurrent && "text-violet-600 animate-pulse",
                        isPending && "text-gray-400"
                      )} />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className={cn(
                      "font-medium text-sm",
                      isCurrent && "text-violet-600 dark:text-violet-400"
                    )}>
                      {step.label}
                    </h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      {step.description}
                    </p>
                    {isCurrent && (
                      <div className="mt-2">
                        <Skeleton className="h-1 w-full" />
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}