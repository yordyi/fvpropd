"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@workspace/ui/components/table"
import { Badge } from "@workspace/ui/components/badge"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"
import { Monitor, Smartphone, Laptop, Server, AlertTriangle, CheckCircle2, Copy, RefreshCw, Cpu, HardDrive, Wifi, Battery, Globe, Zap } from "lucide-react"
import { useState } from "react"
import { cn } from "@workspace/ui/lib/utils"

interface SystemInfoProps {
  data: {
    os: string
    browser: string
    version: string
    userAgent: string
    cores: number
    memory: number | string
    connection: string
    battery: string
    webgl: string
  }
  compact?: boolean
}

export function SystemInfo({ data, compact = false }: SystemInfoProps) {
  const [copied, setCopied] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [showFullUserAgent, setShowFullUserAgent] = useState(false)

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(type)
      setTimeout(() => setCopied(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const refreshSystemInfo = async () => {
    setIsRefreshing(true)
    await new Promise(resolve => setTimeout(resolve, 2000))
    setIsRefreshing(false)
  }

  const getDeviceType = () => {
    const ua = data.userAgent.toLowerCase()
    if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone')) {
      return { type: 'mobile', icon: Smartphone, label: '移动设备' }
    } else if (ua.includes('tablet') || ua.includes('ipad')) {
      return { type: 'tablet', icon: Smartphone, label: '平板设备' }
    } else {
      return { type: 'desktop', icon: Laptop, label: '桌面设备' }
    }
  }

  const getSystemRisk = () => {
    let riskFactors = []
    let score = 0

    // 检查User-Agent暴露程度
    if (data.userAgent.length > 200) {
      riskFactors.push("User-Agent过于详细")
      score += 20
    }

    // 检查硬件信息暴露
    if (data.cores > 12) {
      riskFactors.push("CPU核心数信息暴露")
      score += 15
    }

    // 检查内存信息
    if (typeof data.memory === 'number' && data.memory >= 16) {
      riskFactors.push("内存信息暴露")
      score += 15
    }

    // 检查WebGL信息
    if (data.webgl !== "不支持" && data.webgl !== "已启用") {
      riskFactors.push("显卡信息可能暴露")
      score += 25
    }

    // 检查电池API
    if (data.battery === "支持") {
      riskFactors.push("电池API可用")
      score += 15
    }

    if (score >= 60) {
      return { level: 'high', label: '高', color: 'red', icon: AlertTriangle, factors: riskFactors }
    } else if (score >= 30) {
      return { level: 'medium', label: '中', color: 'yellow', icon: AlertTriangle, factors: riskFactors }
    } else {
      return { level: 'low', label: '低', color: 'green', icon: CheckCircle2, factors: riskFactors }
    }
  }

  const getBrowserSecurity = () => {
    const browser = data.browser.toLowerCase()
    if (browser.includes('firefox')) {
      return { security: 'good', label: '隐私友好', description: 'Firefox提供较好的隐私保护功能' }
    } else if (browser.includes('chrome')) {
      return { security: 'medium', label: '一般', description: 'Chrome具有强大功能但隐私保护相对较弱' }
    } else if (browser.includes('safari')) {
      return { security: 'good', label: '隐私友好', description: 'Safari内置智能防跟踪功能' }
    } else if (browser.includes('edge')) {
      return { security: 'medium', label: '一般', description: 'Edge提供基础的隐私保护功能' }
    } else {
      return { security: 'unknown', label: '未知', description: '未知浏览器的隐私保护能力' }
    }
  }

  const device = getDeviceType()
  const risk = getSystemRisk()
  const browserSecurity = getBrowserSecurity()
  const DeviceIcon = device.icon
  const RiskIcon = risk.icon

  const maskUserAgent = (ua: string) => {
    if (showFullUserAgent || ua.length <= 50) return ua
    return ua.substring(0, 50) + "..."
  }

  if (compact) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Monitor className="h-4 w-4" />
              系统信息
            </CardTitle>
            <Badge variant={risk.level === 'high' ? 'destructive' : risk.level === 'medium' ? 'secondary' : 'default'}>
              风险{risk.label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">操作系统</span>
              <span className="text-sm font-medium">{data.os}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">浏览器</span>
              <span className="text-sm">{data.browser} {data.version}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">设备类型</span>
              <div className="flex items-center gap-1">
                <DeviceIcon className="h-3 w-3" />
                <span className="text-sm">{device.label}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* 主信息卡片 */}
      <Card className="border-2">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-xl flex items-center gap-2">
                <Monitor className="h-5 w-5" />
                系统环境信息
              </CardTitle>
              <CardDescription>检测操作系统、浏览器和硬件配置信息</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={refreshSystemInfo}
                disabled={isRefreshing}
              >
                <RefreshCw className={cn("h-4 w-4 mr-1", isRefreshing && "animate-spin")} />
                刷新信息
              </Button>
              <DeviceIcon className="h-5 w-5 text-primary" />
              <Badge variant="outline">{device.label}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 风险提示 */}
          {risk.factors.length > 0 && (
            <Alert className={cn(
              risk.level === 'high' && "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30",
              risk.level === 'medium' && "border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/30"
            )}>
              <RiskIcon className={cn(
                "h-4 w-4",
                risk.color === 'red' && "text-red-600",
                risk.color === 'yellow' && "text-yellow-600"
              )} />
              <AlertTitle className={cn(
                risk.color === 'red' && "text-red-800 dark:text-red-200",
                risk.color === 'yellow' && "text-yellow-800 dark:text-yellow-200"
              )}>
                系统信息暴露风险
              </AlertTitle>
              <AlertDescription className={cn(
                risk.color === 'red' && "text-red-700 dark:text-red-300",
                risk.color === 'yellow' && "text-yellow-700 dark:text-yellow-300"
              )}>
                检测到以下风险因素：{risk.factors.join("、")}。这些信息可能被用于设备指纹识别。
              </AlertDescription>
            </Alert>
          )}

          {/* 基础信息概览 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <Monitor className="h-6 w-6 mx-auto mb-2 text-primary" />
              <div className="text-sm font-medium">{data.os}</div>
              <div className="text-xs text-muted-foreground">操作系统</div>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <Globe className="h-6 w-6 mx-auto mb-2 text-primary" />
              <div className="text-sm font-medium">{data.browser}</div>
              <div className="text-xs text-muted-foreground">浏览器</div>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <Cpu className="h-6 w-6 mx-auto mb-2 text-primary" />
              <div className="text-sm font-medium">{data.cores} 核</div>
              <div className="text-xs text-muted-foreground">CPU 核心</div>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <Wifi className="h-6 w-6 mx-auto mb-2 text-primary" />
              <div className="text-sm font-medium">{data.connection}</div>
              <div className="text-xs text-muted-foreground">网络连接</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 浏览器详情 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>浏览器信息</CardTitle>
              <CardDescription>浏览器版本、安全性和功能支持</CardDescription>
            </div>
            <Badge variant={browserSecurity.security === 'good' ? 'default' : 'secondary'}>
              {browserSecurity.label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>属性</TableHead>
                <TableHead>值</TableHead>
                <TableHead>隐私影响</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>浏览器名称</TableCell>
                <TableCell>{data.browser}</TableCell>
                <TableCell>
                  <Badge variant={browserSecurity.security === 'good' ? 'default' : 'secondary'}>
                    {browserSecurity.label}
                  </Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>浏览器版本</TableCell>
                <TableCell>{data.version}</TableCell>
                <TableCell>
                  <Badge variant="outline">低</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>WebGL 支持</TableCell>
                <TableCell>{data.webgl}</TableCell>
                <TableCell>
                  <Badge variant={data.webgl !== "不支持" && data.webgl !== "已启用" ? "destructive" : "outline"}>
                    {data.webgl !== "不支持" && data.webgl !== "已启用" ? "高" : "低"}
                  </Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>

          <Separator />

          <div className="space-y-3">
            <h4 className="font-medium">User-Agent 字符串</h4>
            <div className="p-3 bg-muted/30 rounded-lg">
              <div className="flex items-start justify-between gap-3">
                <code className="text-sm font-mono break-all flex-1">
                  {maskUserAgent(data.userAgent)}
                </code>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowFullUserAgent(!showFullUserAgent)}
                  >
                    {showFullUserAgent ? "收起" : "展开"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(data.userAgent, 'useragent')}
                    disabled={copied === 'useragent'}
                  >
                    {copied === 'useragent' ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {browserSecurity.description}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 硬件信息 */}
      <Card>
        <CardHeader>
          <CardTitle>硬件配置</CardTitle>
          <CardDescription>CPU、内存、网络和电池等硬件信息</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>硬件组件</TableHead>
                <TableHead>规格</TableHead>
                <TableHead>隐私风险</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="flex items-center gap-2">
                  <Cpu className="h-4 w-4" />
                  处理器核心
                </TableCell>
                <TableCell>{data.cores} 个逻辑核心</TableCell>
                <TableCell>
                  <Badge variant={data.cores > 12 ? "secondary" : "outline"}>
                    {data.cores > 12 ? "中" : "低"}
                  </Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="flex items-center gap-2">
                  <HardDrive className="h-4 w-4" />
                  设备内存
                </TableCell>
                <TableCell>
                  {typeof data.memory === 'number' ? `${data.memory} GB` : data.memory}
                </TableCell>
                <TableCell>
                  <Badge variant={typeof data.memory === 'number' && data.memory >= 16 ? "secondary" : "outline"}>
                    {typeof data.memory === 'number' && data.memory >= 16 ? "中" : "低"}
                  </Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="flex items-center gap-2">
                  <Wifi className="h-4 w-4" />
                  网络连接
                </TableCell>
                <TableCell>{data.connection}</TableCell>
                <TableCell>
                  <Badge variant="outline">低</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="flex items-center gap-2">
                  <Battery className="h-4 w-4" />
                  电池 API
                </TableCell>
                <TableCell>{data.battery}</TableCell>
                <TableCell>
                  <Badge variant={data.battery === "支持" ? "secondary" : "outline"}>
                    {data.battery === "支持" ? "中" : "低"}
                  </Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 隐私保护建议 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            系统隐私优化建议
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {risk.level === 'high' && (
            <>
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>修改User-Agent：</strong> 使用浏览器扩展或设置来伪装或简化User-Agent字符串。
                </AlertDescription>
              </Alert>
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>禁用硬件API：</strong> 在about:config中禁用dom.battery.enabled和相关硬件检测API。
                </AlertDescription>
              </Alert>
            </>
          )}

          {browserSecurity.security === 'medium' && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>考虑更换浏览器：</strong> Firefox或Safari在隐私保护方面通常表现更好。
              </AlertDescription>
            </Alert>
          )}

          <Alert className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30">
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800 dark:text-blue-200">
              <strong>通用建议：</strong> 定期更新浏览器，启用隐私保护模式，使用隐私友好的搜索引擎和DNS服务。
            </AlertDescription>
          </Alert>

          {data.webgl !== "不支持" && data.webgl !== "已启用" && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>WebGL 信息暴露：</strong> 考虑通过浏览器设置或扩展禁用WebGL以减少显卡指纹识别。
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  )
}