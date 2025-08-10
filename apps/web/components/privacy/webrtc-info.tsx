"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@workspace/ui/components/table"
import { Badge } from "@workspace/ui/components/badge"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"
import { Wifi, Shield, AlertTriangle, CheckCircle2, XCircle, Copy, RefreshCw } from "lucide-react"
import { useState } from "react"
import { cn } from "@workspace/ui/lib/utils"

interface WebRTCInfoProps {
  data: {
    localIPs: string[]
    publicIP: string
    leaked: boolean
    stunServers: string[]
    candidateTypes: string[]
  }
  compact?: boolean
}

export function WebRTCInfo({ data, compact = false }: WebRTCInfoProps) {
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

  const retestWebRTC = async () => {
    setIsRetesting(true)
    await new Promise(resolve => setTimeout(resolve, 2000))
    setIsRetesting(false)
  }

  const getLeakStatus = () => {
    if (!data.leaked) {
      return {
        status: 'safe',
        label: '无泄漏',
        description: 'WebRTC配置安全，未检测到IP地址泄漏',
        color: 'green',
        icon: CheckCircle2
      }
    }
    return {
      status: 'leaked',
      label: 'IP泄漏',
      description: '检测到WebRTC IP地址泄漏，您的真实IP可能暴露',
      color: 'red',
      icon: XCircle
    }
  }

  const leak = getLeakStatus()
  const LeakIcon = leak.icon

  if (compact) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Wifi className="h-4 w-4" />
              WebRTC
            </CardTitle>
            <Badge variant={leak.status === 'leaked' ? 'destructive' : 'default'}>
              {leak.label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">状态</span>
              <div className="flex items-center gap-2">
                <LeakIcon className={cn(
                  "h-4 w-4",
                  leak.color === 'green' && "text-green-600",
                  leak.color === 'red' && "text-red-600"
                )} />
                <span className="text-sm font-medium">{leak.label}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">本地IP</span>
              <span className="text-sm font-mono">{data.localIPs.length} 个</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">STUN服务器</span>
              <span className="text-sm">{data.stunServers.length} 个</span>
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
                <Wifi className="h-5 w-5" />
                WebRTC 检测
              </CardTitle>
              <CardDescription>检测WebRTC配置和潜在的IP地址泄漏</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={retestWebRTC}
                disabled={isRetesting}
              >
                <RefreshCw className={cn("h-4 w-4 mr-1", isRetesting && "animate-spin")} />
                重新检测
              </Button>
              <LeakIcon className={cn(
                "h-5 w-5",
                leak.color === 'green' && "text-green-600",
                leak.color === 'red' && "text-red-600"
              )} />
              <Badge variant={leak.status === 'leaked' ? 'destructive' : 'default'}>
                {leak.label}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 泄漏状态警告 */}
          {leak.status === 'leaked' ? (
            <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30">
              <XCircle className="h-4 w-4 text-red-600" />
              <AlertTitle className="text-red-800 dark:text-red-200">WebRTC IP 泄漏检测</AlertTitle>
              <AlertDescription className="text-red-700 dark:text-red-300">
                {leak.description}。建议在浏览器中禁用WebRTC或使用支持WebRTC保护的VPN服务。
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertTitle className="text-green-800 dark:text-green-200">WebRTC 安全</AlertTitle>
              <AlertDescription className="text-green-700 dark:text-green-300">
                {leak.description}。您的WebRTC配置是安全的。
              </AlertDescription>
            </Alert>
          )}

          {/* 检测结果概览 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {data.localIPs.length}
              </div>
              <div className="text-sm text-muted-foreground">本地IP地址</div>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {data.stunServers.length}
              </div>
              <div className="text-sm text-muted-foreground">STUN服务器</div>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {data.candidateTypes.length}
              </div>
              <div className="text-sm text-muted-foreground">候选类型</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 本地IP地址列表 */}
      <Card>
        <CardHeader>
          <CardTitle>本地 IP 地址</CardTitle>
          <CardDescription>通过WebRTC检测到的本地网络接口地址</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.localIPs.map((ip, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="font-mono">
                    {ip.startsWith('192.168.') ? 'Private' : 
                     ip.startsWith('10.') ? 'Private' : 
                     ip.startsWith('172.') ? 'Private' : 'Public'}
                  </Badge>
                  <code className="font-mono text-sm">{ip}</code>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(ip, `local-${index}`)}
                  disabled={copied === `local-${index}`}
                >
                  {copied === `local-${index}` ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 详细配置信息 */}
      <Card>
        <CardHeader>
          <CardTitle>WebRTC 配置详情</CardTitle>
          <CardDescription>WebRTC连接的详细技术参数</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>配置项</TableHead>
                <TableHead>值</TableHead>
                <TableHead>状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>公网IP匹配</TableCell>
                <TableCell className="font-mono">{data.publicIP}</TableCell>
                <TableCell>
                  <Badge variant={data.leaked ? "destructive" : "default"}>
                    {data.leaked ? "泄漏" : "安全"}
                  </Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>本地IP数量</TableCell>
                <TableCell>{data.localIPs.length} 个接口</TableCell>
                <TableCell>
                  <Badge variant="outline">正常</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>

          <Separator className="my-4" />

          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">STUN 服务器</h4>
              <div className="space-y-2">
                {data.stunServers.map((server, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                    <code className="text-sm">{server}</code>
                    <Badge variant="outline">活跃</Badge>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">候选类型</h4>
              <div className="flex flex-wrap gap-2">
                {data.candidateTypes.map((type, index) => (
                  <Badge key={index} variant="secondary">
                    {type.toUpperCase()}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 防护建议 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            防护建议
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.leaked ? (
            <>
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  在Chrome中访问 chrome://flags/#enable-webrtc-hide-local-ips-with-mdns 并启用此选项。
                </AlertDescription>
              </Alert>
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  在Firefox中访问 about:config，将 media.peerconnection.enabled 设置为 false。
                </AlertDescription>
              </Alert>
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  使用支持WebRTC IP泄漏保护的浏览器扩展或VPN服务。
                </AlertDescription>
              </Alert>
            </>
          ) : (
            <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800 dark:text-green-200">
                您的WebRTC配置良好，无需额外配置。继续保持当前的隐私设置。
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  )
}