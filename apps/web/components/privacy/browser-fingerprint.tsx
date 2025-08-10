"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@workspace/ui/components/table"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@workspace/ui/components/accordion"
import { ScrollArea } from "@workspace/ui/components/scroll-area"
import { Badge } from "@workspace/ui/components/badge"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { Progress } from "@workspace/ui/components/progress"
import { Fingerprint, Shield, AlertTriangle, CheckCircle2, XCircle, Copy, RefreshCw, Eye, EyeOff, Monitor, Palette, Volume2, Globe, Clock, Cpu } from "lucide-react"
import { useState } from "react"
import { cn } from "@workspace/ui/lib/utils"

interface BrowserFingerprintProps {
  data: {
    canvas: string
    webgl: string
    audio: string
    fonts: string[]
    screenResolution: string
    colorDepth: number
    timezone: string
    language: string
    platform: string
    doNotTrack: string | null
    hardwareConcurrency: number
    deviceMemory?: number
    touchSupport: boolean
    cookiesEnabled: boolean
  }
  compact?: boolean
}

export function BrowserFingerprint({ data, compact = false }: BrowserFingerprintProps) {
  const [copied, setCopied] = useState<string | null>(null)
  const [showFullHashes, setShowFullHashes] = useState(false)
  const [isRegenerating, setIsRegenerating] = useState(false)

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(type)
      setTimeout(() => setCopied(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const regenerateFingerprint = async () => {
    setIsRegenerating(true)
    await new Promise(resolve => setTimeout(resolve, 2000))
    setIsRegenerating(false)
  }

  const maskHash = (hash: string) => {
    if (showFullHashes || hash.length <= 8) return hash
    return hash.substring(0, 8) + "..." + hash.substring(hash.length - 4)
  }

  const calculateUniqueness = () => {
    let uniquenessScore = 0
    let factors = []

    // Canvas指纹 (高唯一性)
    if (data.canvas) {
      uniquenessScore += 35
      factors.push({ name: "Canvas指纹", score: 35, risk: "高" })
    }

    // WebGL指纹 (高唯一性)  
    if (data.webgl) {
      uniquenessScore += 30
      factors.push({ name: "WebGL指纹", score: 30, risk: "高" })
    }

    // 音频指纹 (中等唯一性)
    if (data.audio) {
      uniquenessScore += 20
      factors.push({ name: "音频指纹", score: 20, risk: "中" })
    }

    // 字体列表 (中等唯一性)
    if (data.fonts.length > 50) {
      uniquenessScore += 15
      factors.push({ name: "字体列表", score: 15, risk: "中" })
    } else if (data.fonts.length > 20) {
      uniquenessScore += 10
      factors.push({ name: "字体列表", score: 10, risk: "低" })
    }

    // 屏幕分辨率 (低唯一性)
    uniquenessScore += 5
    factors.push({ name: "屏幕分辨率", score: 5, risk: "低" })

    // 其他因素
    if (data.hardwareConcurrency > 8) uniquenessScore += 5
    if (data.deviceMemory && data.deviceMemory >= 8) uniquenessScore += 5

    return {
      score: Math.min(uniquenessScore, 100),
      factors,
      level: uniquenessScore >= 80 ? '高度独特' : 
             uniquenessScore >= 50 ? '较为独特' : 
             uniquenessScore >= 30 ? '一般独特' : '较难识别'
    }
  }

  const uniqueness = calculateUniqueness()

  const getFingerprintRisk = () => {
    if (uniqueness.score >= 80) {
      return {
        level: 'high',
        label: '高风险',
        description: '您的浏览器指纹高度独特，容易被追踪识别',
        color: 'red',
        icon: XCircle
      }
    } else if (uniqueness.score >= 50) {
      return {
        level: 'medium',
        label: '中风险',
        description: '您的浏览器指纹具有一定独特性，存在被追踪的风险',
        color: 'yellow',
        icon: AlertTriangle
      }
    } else {
      return {
        level: 'low',
        label: '低风险',
        description: '您的浏览器指纹相对常见，追踪难度较大',
        color: 'green',
        icon: CheckCircle2
      }
    }
  }

  const risk = getFingerprintRisk()
  const RiskIcon = risk.icon

  if (compact) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Fingerprint className="h-4 w-4" />
              浏览器指纹
            </CardTitle>
            <Badge variant={risk.level === 'high' ? 'destructive' : risk.level === 'medium' ? 'secondary' : 'default'}>
              {risk.label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">独特性</span>
              <span className="text-sm font-medium">{uniqueness.level}</span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">评分</span>
                <span className="text-xs font-mono">{uniqueness.score}/100</span>
              </div>
              <Progress value={uniqueness.score} className="h-1" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">特征数量</span>
              <span className="text-sm">{uniqueness.factors.length} 项</span>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* 主状态卡片 */}
      <Card className="border-2">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-xl flex items-center gap-2">
                <Fingerprint className="h-5 w-5" />
                浏览器指纹分析
              </CardTitle>
              <CardDescription>分析浏览器特征和设备识别风险</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={regenerateFingerprint}
                disabled={isRegenerating}
              >
                <RefreshCw className={cn("h-4 w-4 mr-1", isRegenerating && "animate-spin")} />
                重新生成
              </Button>
              <RiskIcon className={cn(
                "h-5 w-5",
                risk.color === 'green' && "text-green-600",
                risk.color === 'yellow' && "text-yellow-600",
                risk.color === 'red' && "text-red-600"
              )} />
              <Badge variant={risk.level === 'high' ? 'destructive' : risk.level === 'medium' ? 'secondary' : 'default'}>
                {risk.label}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 风险警告 */}
          <Alert className={cn(
            risk.level === 'high' && "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30",
            risk.level === 'medium' && "border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/30",
            risk.level === 'low' && "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30"
          )}>
            <RiskIcon className={cn(
              "h-4 w-4",
              risk.color === 'green' && "text-green-600",
              risk.color === 'yellow' && "text-yellow-600",
              risk.color === 'red' && "text-red-600"
            )} />
            <AlertTitle className={cn(
              risk.color === 'green' && "text-green-800 dark:text-green-200",
              risk.color === 'yellow' && "text-yellow-800 dark:text-yellow-200",
              risk.color === 'red' && "text-red-800 dark:text-red-200"
            )}>
              指纹风险评估：{risk.label}
            </AlertTitle>
            <AlertDescription className={cn(
              risk.color === 'green' && "text-green-700 dark:text-green-300",
              risk.color === 'yellow' && "text-yellow-700 dark:text-yellow-300",
              risk.color === 'red' && "text-red-700 dark:text-red-300"
            )}>
              {risk.description}
            </AlertDescription>
          </Alert>

          {/* 独特性评分 */}
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium">指纹独特性评分</h4>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-primary">{uniqueness.score}</span>
                <span className="text-sm text-muted-foreground">/100</span>
              </div>
            </div>
            <Progress value={uniqueness.score} className="h-3 mb-2" />
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">独特性等级</span>
              <Badge variant={uniqueness.score >= 80 ? 'destructive' : uniqueness.score >= 50 ? 'secondary' : 'default'}>
                {uniqueness.level}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 指纹特征详情 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>指纹特征详情</CardTitle>
              <CardDescription>浏览器和设备的详细特征信息</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFullHashes(!showFullHashes)}
            >
              {showFullHashes ? (
                <>
                  <EyeOff className="h-4 w-4 mr-1" />
                  隐藏完整哈希
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4 mr-1" />
                  显示完整哈希
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {/* Canvas 指纹 */}
            <AccordionItem value="canvas">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  Canvas 指纹
                  <Badge variant="destructive" className="ml-auto">高风险</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Canvas指纹通过渲染文本和图形来检测显卡、驱动程序和字体渲染差异，是最强的指纹识别方法之一。
                </p>
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <code className="text-sm font-mono">{maskHash(data.canvas)}</code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(data.canvas, 'canvas')}
                    disabled={copied === 'canvas'}
                  >
                    {copied === 'canvas' ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* WebGL 指纹 */}
            <AccordionItem value="webgl">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Monitor className="h-4 w-4" />
                  WebGL 指纹
                  <Badge variant="destructive" className="ml-auto">高风险</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  WebGL指纹通过图形渲染能力检测显卡型号、驱动版本等信息，可以精确识别设备。
                </p>
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <code className="text-sm font-mono">{maskHash(data.webgl)}</code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(data.webgl, 'webgl')}
                    disabled={copied === 'webgl'}
                  >
                    {copied === 'webgl' ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* 音频指纹 */}
            <AccordionItem value="audio">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Volume2 className="h-4 w-4" />
                  音频指纹
                  <Badge variant="secondary" className="ml-auto">中风险</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  音频指纹通过AudioContext API生成音频信号，不同设备的音频处理硬件会产生细微差异。
                </p>
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <code className="text-sm font-mono">{maskHash(data.audio)}</code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(data.audio, 'audio')}
                    disabled={copied === 'audio'}
                  >
                    {copied === 'audio' ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* 字体列表 */}
            <AccordionItem value="fonts">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  已安装字体
                  <Badge variant="secondary" className="ml-auto">中风险</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-sm text-muted-foreground mb-3">
                  检测到 {data.fonts.length} 个字体。字体列表可以揭示操作系统、已安装软件等信息。
                </p>
                <ScrollArea className="h-40 w-full border rounded-md">
                  <div className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {data.fonts.map((font, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {font}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </ScrollArea>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>

      {/* 系统和浏览器信息 */}
      <Card>
        <CardHeader>
          <CardTitle>设备和环境信息</CardTitle>
          <CardDescription>基础的设备和浏览器环境特征</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>属性</TableHead>
                <TableHead>值</TableHead>
                <TableHead>风险等级</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="flex items-center gap-2">
                  <Monitor className="h-4 w-4" />
                  屏幕分辨率
                </TableCell>
                <TableCell className="font-mono">{data.screenResolution}</TableCell>
                <TableCell>
                  <Badge variant="outline">低</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>颜色深度</TableCell>
                <TableCell>{data.colorDepth} 位</TableCell>
                <TableCell>
                  <Badge variant="outline">低</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  时区
                </TableCell>
                <TableCell>{data.timezone}</TableCell>
                <TableCell>
                  <Badge variant="secondary">中</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  语言
                </TableCell>
                <TableCell>{data.language}</TableCell>
                <TableCell>
                  <Badge variant="outline">低</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>操作系统</TableCell>
                <TableCell>{data.platform}</TableCell>
                <TableCell>
                  <Badge variant="outline">低</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="flex items-center gap-2">
                  <Cpu className="h-4 w-4" />
                  CPU 核心数
                </TableCell>
                <TableCell>{data.hardwareConcurrency}</TableCell>
                <TableCell>
                  <Badge variant={data.hardwareConcurrency > 8 ? "secondary" : "outline"}>
                    {data.hardwareConcurrency > 8 ? "中" : "低"}
                  </Badge>
                </TableCell>
              </TableRow>
              {data.deviceMemory && (
                <TableRow>
                  <TableCell>设备内存</TableCell>
                  <TableCell>{data.deviceMemory} GB</TableCell>
                  <TableCell>
                    <Badge variant={data.deviceMemory >= 8 ? "secondary" : "outline"}>
                      {data.deviceMemory >= 8 ? "中" : "低"}
                    </Badge>
                  </TableCell>
                </TableRow>
              )}
              <TableRow>
                <TableCell>触摸支持</TableCell>
                <TableCell>{data.touchSupport ? "是" : "否"}</TableCell>
                <TableCell>
                  <Badge variant="outline">低</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Cookie 支持</TableCell>
                <TableCell>{data.cookiesEnabled ? "已启用" : "已禁用"}</TableCell>
                <TableCell>
                  <Badge variant="outline">低</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Do Not Track</TableCell>
                <TableCell>{data.doNotTrack || "未设置"}</TableCell>
                <TableCell>
                  <Badge variant="outline">低</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 防护建议 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            反指纹追踪建议
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {risk.level === 'high' && (
            <>
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>使用专门的隐私浏览器：</strong> 考虑使用Tor Browser或配置了反指纹功能的Firefox。
                </AlertDescription>
              </Alert>
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>禁用JavaScript：</strong> 在隐私要求极高的场合，可以考虑禁用JavaScript。
                </AlertDescription>
              </Alert>
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>使用浏览器扩展：</strong> 安装uBlock Origin、Privacy Badger等隐私保护扩展。
                </AlertDescription>
              </Alert>
            </>
          )}

          {risk.level === 'medium' && (
            <>
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>调整浏览器设置：</strong> 禁用WebGL、Canvas API，使用通用User-Agent。
                </AlertDescription>
              </Alert>
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>定期清理：</strong> 定期清除Cookie、本地存储和浏览历史。
                </AlertDescription>
              </Alert>
            </>
          )}

          <Alert className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30">
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800 dark:text-blue-200">
              <strong>推荐工具：</strong> Firefox + uBlock Origin + Disable WebRTC + Canvas Blocker扩展组合提供良好的反指纹保护。
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}