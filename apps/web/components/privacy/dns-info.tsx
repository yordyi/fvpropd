"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@workspace/ui/components/table"
import { Badge } from "@workspace/ui/components/badge"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"
import { Shield, AlertTriangle, CheckCircle2, XCircle, Copy, RefreshCw, Zap, Lock } from "lucide-react"
import { useState } from "react"
import { cn } from "@workspace/ui/lib/utils"

interface DNSInfoProps {
  data: {
    servers: string[]
    provider: string
    dnssec: boolean
    doh: boolean
    leaked: boolean
    reverseIP: string
  }
  compact?: boolean
}

export function DNSInfo({ data, compact = false }: DNSInfoProps) {
  const [copied, setCopied] = useState<string | null>(null)
  const [isRetesting, setIsRetesting] = useState(false)

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(type)
      setTimeout(() => setCopied(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const retestDNS = async () => {
    setIsRetesting(true)
    await new Promise(resolve => setTimeout(resolve, 2000))
    setIsRetesting(false)
  }

  const getDNSSecurityLevel = () => {
    let score = 0
    let issues = []

    if (data.dnssec) score += 30
    else issues.push("DNSSEC未启用")

    if (data.doh) score += 30
    else issues.push("DNS over HTTPS未启用")

    if (!data.leaked) score += 40
    else issues.push("DNS泄漏检测")

    if (score >= 90) {
      return { level: 'excellent', label: '优秀', color: 'green', icon: CheckCircle2, issues }
    } else if (score >= 70) {
      return { level: 'good', label: '良好', color: 'blue', icon: Shield, issues }
    } else if (score >= 40) {
      return { level: 'warning', label: '一般', color: 'yellow', icon: AlertTriangle, issues }
    } else {
      return { level: 'poor', label: '较差', color: 'red', icon: XCircle, issues }
    }
  }

  const security = getDNSSecurityLevel()
  const SecurityIcon = security.icon

  const getProviderInfo = (provider: string) => {
    const providers: Record<string, { type: string; privacy: string; description: string }> = {
      'Google Public DNS': {
        type: '商业',
        privacy: '记录查询日志',
        description: 'Google提供的免费DNS服务，性能优异但会记录查询'
      },
      'Cloudflare DNS': {
        type: '隐私友好',
        privacy: '不记录个人信息',
        description: 'Cloudflare提供的隐私优先DNS服务'
      },
      'Quad9': {
        type: '安全导向',
        privacy: '不记录个人IP',
        description: '专注于安全和隐私保护的DNS服务'
      },
      'OpenDNS': {
        type: '功能丰富',
        privacy: '记录查询统计',
        description: 'Cisco提供的DNS服务，包含内容过滤功能'
      }
    }
    
    return providers[provider] || {
      type: '未知',
      privacy: '隐私政策未知',
      description: '未识别的DNS提供商'
    }
  }

  const providerInfo = getProviderInfo(data.provider)

  if (compact) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="h-4 w-4" />
              DNS
            </CardTitle>
            <Badge variant={security.level === 'poor' ? 'destructive' : security.level === 'excellent' ? 'default' : 'secondary'}>
              {security.label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">提供商</span>
              <span className="text-sm font-medium">{data.provider}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">DNSSEC</span>
              <Badge variant={data.dnssec ? "default" : "destructive"} className="text-xs">
                {data.dnssec ? "已启用" : "未启用"}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">DoH</span>
              <Badge variant={data.doh ? "default" : "secondary"} className="text-xs">
                {data.doh ? "已启用" : "未启用"}
              </Badge>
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
                <Shield className="h-5 w-5" />
                DNS 安全检测
              </CardTitle>
              <CardDescription>检测DNS配置、安全特性和隐私保护</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={retestDNS}
                disabled={isRetesting}
              >
                <RefreshCw className={cn("h-4 w-4 mr-1", isRetesting && "animate-spin")} />
                重新检测
              </Button>
              <SecurityIcon className={cn(
                "h-5 w-5",
                security.color === 'green' && "text-green-600",
                security.color === 'blue' && "text-blue-600",
                security.color === 'yellow' && "text-yellow-600",
                security.color === 'red' && "text-red-600"
              )} />
              <Badge variant={security.level === 'poor' ? 'destructive' : security.level === 'excellent' ? 'default' : 'secondary'}>
                {security.label}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 安全状态警告 */}
          {security.issues.length > 0 && (
            <Alert className={cn(
              "border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/30",
              security.level === 'poor' && "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30"
            )}>
              <AlertTriangle className={cn(
                "h-4 w-4",
                security.level === 'poor' ? "text-red-600" : "text-yellow-600"
              )} />
              <AlertTitle className={cn(
                security.level === 'poor' ? "text-red-800 dark:text-red-200" : "text-yellow-800 dark:text-yellow-200"
              )}>
                DNS 安全问题
              </AlertTitle>
              <AlertDescription className={cn(
                security.level === 'poor' ? "text-red-700 dark:text-red-300" : "text-yellow-700 dark:text-yellow-300"
              )}>
                检测到以下问题：{security.issues.join("、")}。建议优化DNS配置以提升安全性。
              </AlertDescription>
            </Alert>
          )}

          {security.level === 'excellent' && (
            <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertTitle className="text-green-800 dark:text-green-200">DNS 配置优秀</AlertTitle>
              <AlertDescription className="text-green-700 dark:text-green-300">
                您的DNS配置启用了所有重要的安全特性，隐私保护良好。
              </AlertDescription>
            </Alert>
          )}

          {/* DNS提供商信息 */}
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium">DNS 提供商</h4>
              <Badge variant="outline">{providerInfo.type}</Badge>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">服务商</span>
                <span className="font-medium">{data.provider}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">隐私政策</span>
                <span className="text-sm">{providerInfo.privacy}</span>
              </div>
              <p className="text-sm text-muted-foreground mt-2">{providerInfo.description}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* DNS服务器列表 */}
      <Card>
        <CardHeader>
          <CardTitle>DNS 服务器</CardTitle>
          <CardDescription>当前使用的DNS解析服务器列表</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.servers.map((server, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="font-mono">
                    {index === 0 ? 'Primary' : 'Secondary'}
                  </Badge>
                  <code className="font-mono text-sm">{server}</code>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    活跃
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(server, `dns-${index}`)}
                    disabled={copied === `dns-${index}`}
                  >
                    {copied === `dns-${index}` ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 安全特性详情 */}
      <Card>
        <CardHeader>
          <CardTitle>DNS 安全特性</CardTitle>
          <CardDescription>当前DNS配置的安全功能状态</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>安全特性</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>描述</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  DNSSEC
                </TableCell>
                <TableCell>
                  <Badge variant={data.dnssec ? "default" : "destructive"}>
                    {data.dnssec ? (
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        已启用
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <XCircle className="h-3 w-3" />
                        未启用
                      </div>
                    )}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {data.dnssec ? "DNS响应已验证，防止DNS欺骗" : "DNS响应未验证，存在安全风险"}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  DNS over HTTPS
                </TableCell>
                <TableCell>
                  <Badge variant={data.doh ? "default" : "secondary"}>
                    {data.doh ? (
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        已启用
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        未启用
                      </div>
                    )}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {data.doh ? "DNS查询已加密传输" : "DNS查询明文传输，可能被监听"}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  DNS 泄漏
                </TableCell>
                <TableCell>
                  <Badge variant={data.leaked ? "destructive" : "default"}>
                    {data.leaked ? (
                      <div className="flex items-center gap-1">
                        <XCircle className="h-3 w-3" />
                        检测到泄漏
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        无泄漏
                      </div>
                    )}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {data.leaked ? "DNS查询可能绕过VPN" : "DNS查询路由正常"}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>

          <Separator className="my-4" />

          <div className="space-y-3">
            <h4 className="font-medium">反向DNS解析</h4>
            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <div>
                <div className="font-medium text-sm">反向解析结果</div>
                <code className="text-xs text-muted-foreground">{data.reverseIP}</code>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(data.reverseIP, 'reverse')}
                disabled={copied === 'reverse'}
              >
                {copied === 'reverse' ? (
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 优化建议 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            DNS 优化建议
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {!data.dnssec && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>启用DNSSEC：</strong> 使用支持DNSSEC的DNS服务，如Cloudflare (1.1.1.1) 或 Quad9 (9.9.9.9)。
              </AlertDescription>
            </Alert>
          )}
          
          {!data.doh && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>启用DNS over HTTPS：</strong> 在浏览器设置中启用DoH，或使用支持DoH的DNS客户端。
              </AlertDescription>
            </Alert>
          )}

          {data.leaked && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>修复DNS泄漏：</strong> 检查VPN配置，确保DNS查询通过VPN隧道路由。
              </AlertDescription>
            </Alert>
          )}

          <Alert>
            <CheckCircle2 className="h-4 w-4" />
            <AlertDescription>
              <strong>推荐DNS服务：</strong> Cloudflare (1.1.1.1)、Quad9 (9.9.9.9)、AdGuard DNS (94.140.14.14) 都提供良好的隐私保护。
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}