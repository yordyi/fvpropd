"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Progress } from "@workspace/ui/components/progress"
import { Badge } from "@workspace/ui/components/badge"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Shield, CheckCircle2, AlertTriangle, XCircle, TrendingUp, Info } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

interface PrivacyScoreProps {
  score: {
    score: number
    level: string
    details?: {
      ip: number
      webrtc: number
      dns: number
      fingerprint: number
      tracking: number
    }
  }
  compact?: boolean
  detailed?: boolean
}

export function PrivacyScore({ score, compact = false, detailed = false }: PrivacyScoreProps) {
  const getScoreColor = (value: number) => {
    if (value >= 90) return "text-green-600"
    if (value >= 70) return "text-blue-600"
    if (value >= 50) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreIcon = (value: number) => {
    if (value >= 90) return CheckCircle2
    if (value >= 70) return Shield
    if (value >= 50) return AlertTriangle
    return XCircle
  }

  const ScoreIcon = getScoreIcon(score.score)

  if (compact) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">隐私评分</CardTitle>
            <Badge variant={score.score >= 70 ? "default" : "destructive"}>
              {score.score}分
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={score.score} className="h-2" />
          <p className="text-sm text-muted-foreground mt-2">{score.level}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* 主评分卡片 */}
      <Card className="border-2">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">隐私安全评分</CardTitle>
              <CardDescription>基于多维度检测的综合安全评估</CardDescription>
            </div>
            <div className="text-right">
              <div className={cn("text-5xl font-bold", getScoreColor(score.score))}>
                {score.score}
              </div>
              <Badge 
                variant={score.score >= 90 ? "default" : score.score >= 70 ? "secondary" : "destructive"}
                className="mt-2"
              >
                {score.level}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Progress value={score.score} className="h-4" />
            <div 
              className="absolute top-1/2 -translate-y-1/2 flex items-center gap-1"
              style={{ left: `${score.score}%` }}
            >
              <ScoreIcon className={cn("h-6 w-6", getScoreColor(score.score))} />
            </div>
          </div>

          {/* 评分说明 */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>评分说明</AlertTitle>
            <AlertDescription>
              隐私评分基于IP安全、WebRTC防护、DNS配置、浏览器指纹和跟踪防护等多个维度综合计算。
              分数越高，您的隐私保护越好。
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* 详细评分 */}
      {detailed && score.details && (
        <Card>
          <CardHeader>
            <CardTitle>详细评分</CardTitle>
            <CardDescription>各项隐私保护指标详情</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(score.details).map(([key, value]) => {
              const labels: Record<string, string> = {
                ip: "IP地址保护",
                webrtc: "WebRTC防护",
                dns: "DNS安全",
                fingerprint: "浏览器指纹",
                tracking: "跟踪防护"
              }
              
              return (
                <div key={key} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{labels[key]}</span>
                    <span className={cn("text-sm font-bold", getScoreColor(value))}>
                      {value}分
                    </span>
                  </div>
                  <Progress value={value} className="h-2" />
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}

      {/* 建议卡片 */}
      {!compact && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              提升建议
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {score.score < 90 && (
              <>
                {score.details?.fingerprint && score.details.fingerprint < 70 && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      您的浏览器指纹较为独特，建议使用隐私浏览器或启用防跟踪扩展。
                    </AlertDescription>
                  </Alert>
                )}
                {score.details?.ip && score.details.ip < 80 && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      建议使用VPN服务来隐藏您的真实IP地址。
                    </AlertDescription>
                  </Alert>
                )}
                {score.details?.dns && score.details.dns < 80 && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      推荐使用加密DNS服务，如Cloudflare DNS或Quad9。
                    </AlertDescription>
                  </Alert>
                )}
              </>
            )}
            {score.score >= 90 && (
              <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800 dark:text-green-200">
                  您的隐私保护状态良好，继续保持当前的安全习惯。
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}