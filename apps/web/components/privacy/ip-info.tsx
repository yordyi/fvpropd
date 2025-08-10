"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@workspace/ui/components/table"
import { Badge } from "@workspace/ui/components/badge"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Toggle } from "@workspace/ui/components/toggle"
import { Button } from "@workspace/ui/components/button"
import { Globe, MapPin, Wifi, Shield, AlertTriangle, CheckCircle2, Copy, Eye, EyeOff } from "lucide-react"
import { useState } from "react"
import { cn } from "@workspace/ui/lib/utils"

interface IPInfoProps {
  data: {
    publicIP: string
    ipv6?: string
    location: string
    isp: string
    type: string
    proxy: boolean
    vpn: boolean
    tor: boolean
    asn: string
    hostname: string
  }
  compact?: boolean
}

export function IPInfo({ data, compact = false }: IPInfoProps) {
  const [showFullIP, setShowFullIP] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(type)
      setTimeout(() => setCopied(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const maskIP = (ip: string) => {
    if (showFullIP) return ip
    const parts = ip.split('.')
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.XX.XXX`
    }
    return ip.replace(/[a-f0-9]{4}:/g, 'xxxx:').slice(0, -1)
  }

  const getSecurityStatus = () => {
    if (data.tor) return { status: 'tor', label: 'Tor网络', color: 'violet', icon: Shield }
    if (data.vpn) return { status: 'vpn', label: 'VPN保护', color: 'green', icon: CheckCircle2 }
    if (data.proxy) return { status: 'proxy', label: '代理服务器', color: 'blue', icon: Shield }
    return { status: 'direct', label: '直接连接', color: 'orange', icon: AlertTriangle }
  }

  const security = getSecurityStatus()
  const SecurityIcon = security.icon

  if (compact) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Globe className="h-4 w-4" />
              IP 地址
            </CardTitle>
            <Badge variant={security.status === 'direct' ? 'destructive' : 'default'}>
              {security.label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">公网IP</span>
              <div className="flex items-center gap-2">
                <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                  {maskIP(data.publicIP)}
                </code>
                <Toggle 
                  size="sm" 
                  pressed={showFullIP}
                  onPressedChange={setShowFullIP}
                >
                  {showFullIP ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                </Toggle>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">位置</span>
              <span className="text-sm font-medium flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {data.location}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">ISP</span>
              <span className="text-sm">{data.isp}</span>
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
                <Globe className="h-5 w-5" />
                IP 地址检测
              </CardTitle>
              <CardDescription>检测您的网络连接和地理位置信息</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <SecurityIcon className={cn(
                "h-5 w-5",
                security.color === 'green' && "text-green-600",
                security.color === 'blue' && "text-blue-600",
                security.color === 'violet' && "text-violet-600",
                security.color === 'orange' && "text-orange-600"
              )} />
              <Badge variant={security.status === 'direct' ? 'destructive' : 'default'}>
                {security.label}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 安全状态警告 */}
          {security.status === 'direct' && (
            <Alert className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/30">
              <AlertTriangle className="h-4 w-4 text-orange-600" />
              <AlertTitle className="text-orange-800 dark:text-orange-200">直接连接警告</AlertTitle>
              <AlertDescription className="text-orange-700 dark:text-orange-300">
                您的网络连接未经过代理或VPN保护，真实IP地址可能暴露。建议使用VPN服务增强隐私保护。
              </AlertDescription>
            </Alert>
          )}

          {security.status === 'vpn' && (
            <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertTitle className="text-green-800 dark:text-green-200">VPN 保护已启用</AlertTitle>
              <AlertDescription className="text-green-700 dark:text-green-300">
                检测到您正在使用VPN服务，您的真实IP地址已被有效隐藏。
              </AlertDescription>
            </Alert>
          )}

          {/* IP地址显示 */}
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium">公网 IP 地址</h4>
              <div className="flex items-center gap-2">
                <Toggle 
                  pressed={showFullIP}
                  onPressedChange={setShowFullIP}
                  className="h-8"
                >
                  {showFullIP ? (
                    <>
                      <EyeOff className="h-4 w-4 mr-1" />
                      隐藏
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4 mr-1" />
                      显示
                    </>
                  )}
                </Toggle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(data.publicIP, 'ip')}
                  disabled={copied === 'ip'}
                >
                  {copied === 'ip' ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
            <code className="text-lg font-mono bg-background px-3 py-2 rounded border block text-center">
              {maskIP(data.publicIP)}
            </code>
            {data.ipv6 && (
              <div className="mt-3 pt-3 border-t">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">IPv6 地址</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(data.ipv6!, 'ipv6')}
                    disabled={copied === 'ipv6'}
                  >
                    {copied === 'ipv6' ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <code className="text-sm font-mono bg-background px-2 py-1 rounded border block">
                  {showFullIP ? data.ipv6 : maskIP(data.ipv6)}
                </code>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 详细信息表格 */}
      <Card>
        <CardHeader>
          <CardTitle>网络详细信息</CardTitle>
          <CardDescription>IP地址相关的详细网络和地理信息</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>属性</TableHead>
                <TableHead>值</TableHead>
                <TableHead>状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  地理位置
                </TableCell>
                <TableCell className="font-mono">{data.location}</TableCell>
                <TableCell>
                  <Badge variant="outline">已确定</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="flex items-center gap-2">
                  <Wifi className="h-4 w-4" />
                  网络提供商
                </TableCell>
                <TableCell>{data.isp}</TableCell>
                <TableCell>
                  <Badge variant="outline">{data.type}</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>ASN</TableCell>
                <TableCell className="font-mono">{data.asn}</TableCell>
                <TableCell>
                  <Badge variant="outline">已识别</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>主机名</TableCell>
                <TableCell className="font-mono">{data.hostname}</TableCell>
                <TableCell>
                  <Badge variant="outline">已解析</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>代理检测</TableCell>
                <TableCell>
                  {data.proxy ? (
                    <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      检测到代理
                    </Badge>
                  ) : (
                    <Badge variant="outline">无代理</Badge>
                  )}
                </TableCell>
                <TableCell>
                  {data.proxy ? (
                    <CheckCircle2 className="h-4 w-4 text-blue-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                  )}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>VPN检测</TableCell>
                <TableCell>
                  {data.vpn ? (
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                      检测到VPN
                    </Badge>
                  ) : (
                    <Badge variant="outline">无VPN</Badge>
                  )}
                </TableCell>
                <TableCell>
                  {data.vpn ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                  )}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Tor检测</TableCell>
                <TableCell>
                  {data.tor ? (
                    <Badge className="bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200">
                      检测到Tor
                    </Badge>
                  ) : (
                    <Badge variant="outline">非Tor</Badge>
                  )}
                </TableCell>
                <TableCell>
                  {data.tor ? (
                    <CheckCircle2 className="h-4 w-4 text-violet-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                  )}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}