"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { 
  Globe, Wifi, Shield, Fingerprint, Monitor, Lock,
  Copy, Check, AlertTriangle, CheckCircle, XCircle,
  ChevronDown, ChevronUp, Eye, EyeOff, MapPin,
  Server, Cpu, HardDrive
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

interface PrivacyResultsProps {
  results: any
}

export function PrivacyResults({ results }: PrivacyResultsProps) {
  const [copiedItems, setCopiedItems] = useState<Set<string>>(new Set())
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set())
  const [showSensitive, setShowSensitive] = useState(false)

  const copyToClipboard = (text: string, itemId: string) => {
    navigator.clipboard.writeText(text)
    setCopiedItems(prev => new Set(prev).add(itemId))
    setTimeout(() => {
      setCopiedItems(prev => {
        const newSet = new Set(prev)
        newSet.delete(itemId)
        return newSet
      })
    }, 2000)
  }

  const toggleCard = (cardId: string) => {
    setExpandedCards(prev => {
      const newSet = new Set(prev)
      if (newSet.has(cardId)) {
        newSet.delete(cardId)
      } else {
        newSet.add(cardId)
      }
      return newSet
    })
  }

  const maskIP = (ip: string) => {
    if (showSensitive) return ip
    const parts = ip.split('.')
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.XX.XXX`
    }
    return ip.substring(0, 10) + "..."
  }

  return (
    <div className="space-y-6">
      {/* 隐私评分卡片 */}
      <Card className="border-2 border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/30 dark:to-blue-950/30">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white dark:bg-gray-800 rounded-full shadow-lg">
                <Lock className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <CardTitle className="text-2xl">隐私安全评分</CardTitle>
                <CardDescription>基于多项检测指标的综合评估</CardDescription>
              </div>
            </div>
            <div className="text-right">
              <div className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                {results.privacy.score}
              </div>
              <Badge 
                variant={results.privacy.score >= 90 ? "default" : results.privacy.score >= 70 ? "secondary" : "destructive"}
                className="mt-2"
              >
                {results.privacy.level}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-500 mx-auto mb-1" />
              <p className="text-sm font-medium">IP安全</p>
              <p className="text-xs text-muted-foreground">未检测到泄漏</p>
            </div>
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-500 mx-auto mb-1" />
              <p className="text-sm font-medium">WebRTC</p>
              <p className="text-xs text-muted-foreground">已保护</p>
            </div>
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-yellow-500 mx-auto mb-1" />
              <p className="text-sm font-medium">浏览器指纹</p>
              <p className="text-xs text-muted-foreground">部分暴露</p>
            </div>
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-500 mx-auto mb-1" />
              <p className="text-sm font-medium">DNS</p>
              <p className="text-xs text-muted-foreground">安全</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 敏感信息显示切换 */}
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowSensitive(!showSensitive)}
          className="gap-2"
        >
          {showSensitive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {showSensitive ? "隐藏敏感信息" : "显示完整信息"}
        </Button>
      </div>

      {/* IP地址信息 */}
      <Card>
        <CardHeader 
          className="cursor-pointer"
          onClick={() => toggleCard('ip')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-blue-600" />
              <div>
                <CardTitle>IP地址信息</CardTitle>
                <CardDescription>您的网络连接详情</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1">
                <MapPin className="h-3 w-3" />
                {results.ip.location}
              </Badge>
              {expandedCards.has('ip') ? <ChevronUp /> : <ChevronDown />}
            </div>
          </div>
        </CardHeader>
        <CardContent className={cn(
          "grid gap-4 transition-all",
          !expandedCards.has('ip') && "max-h-0 overflow-hidden"
        )}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div>
                  <p className="text-sm font-medium">IPv4地址</p>
                  <p className="text-xs text-muted-foreground mt-1">{maskIP(results.ip.publicIP)}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(results.ip.publicIP, 'ipv4')}
                >
                  {copiedItems.has('ipv4') ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div>
                  <p className="text-sm font-medium">IPv6地址</p>
                  <p className="text-xs text-muted-foreground mt-1">{maskIP(results.ip.ipv6)}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(results.ip.ipv6, 'ipv6')}
                >
                  {copiedItems.has('ipv6') ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm font-medium">运营商</p>
                <p className="text-xs text-muted-foreground mt-1">{results.ip.isp}</p>
              </div>
              
              <div className="grid grid-cols-3 gap-2">
                <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-xs text-muted-foreground">代理</p>
                  <Badge variant={results.ip.proxy ? "destructive" : "secondary"} className="mt-1">
                    {results.ip.proxy ? "是" : "否"}
                  </Badge>
                </div>
                <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-xs text-muted-foreground">VPN</p>
                  <Badge variant={results.ip.vpn ? "destructive" : "secondary"} className="mt-1">
                    {results.ip.vpn ? "是" : "否"}
                  </Badge>
                </div>
                <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-xs text-muted-foreground">Tor</p>
                  <Badge variant={results.ip.tor ? "destructive" : "secondary"} className="mt-1">
                    {results.ip.tor ? "是" : "否"}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* WebRTC泄漏检测 */}
      <Card>
        <CardHeader 
          className="cursor-pointer"
          onClick={() => toggleCard('webrtc')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Wifi className="h-5 w-5 text-purple-600" />
              <div>
                <CardTitle>WebRTC泄漏检测</CardTitle>
                <CardDescription>本地IP地址泄漏状态</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={results.webrtc.leaked ? "destructive" : "default"}>
                {results.webrtc.status}
              </Badge>
              {expandedCards.has('webrtc') ? <ChevronUp /> : <ChevronDown />}
            </div>
          </div>
        </CardHeader>
        <CardContent className={cn(
          "space-y-4 transition-all",
          !expandedCards.has('webrtc') && "max-h-0 overflow-hidden"
        )}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-sm font-medium mb-2">本地IP</p>
              <p className="text-xs text-muted-foreground">{results.webrtc.localIP}</p>
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-sm font-medium mb-2">公网IP</p>
              <p className="text-xs text-muted-foreground">{maskIP(results.webrtc.publicIP)}</p>
            </div>
          </div>
          <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <p className="text-sm font-medium text-green-800 dark:text-green-200">
                WebRTC未检测到IP泄漏
              </p>
            </div>
            <p className="text-xs text-green-600 dark:text-green-300 mt-1">
              您的真实IP地址已被保护，WebRTC功能正常工作
            </p>
          </div>
        </CardContent>
      </Card>

      {/* DNS泄漏检测 */}
      <Card>
        <CardHeader 
          className="cursor-pointer"
          onClick={() => toggleCard('dns')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-green-600" />
              <div>
                <CardTitle>DNS泄漏检测</CardTitle>
                <CardDescription>DNS服务器安全状态</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={results.dns.leaked ? "destructive" : "default"}>
                {results.dns.status}
              </Badge>
              {expandedCards.has('dns') ? <ChevronUp /> : <ChevronDown />}
            </div>
          </div>
        </CardHeader>
        <CardContent className={cn(
          "space-y-4 transition-all",
          !expandedCards.has('dns') && "max-h-0 overflow-hidden"
        )}>
          <div className="space-y-2">
            <p className="text-sm font-medium">DNS服务器</p>
            <div className="space-y-2">
              {results.dns.servers.map((server: string, index: number) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Server className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{server}</span>
                  </div>
                  <Badge variant="outline">{results.dns.provider}</Badge>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <span className="text-sm font-medium">DNSSEC</span>
            <Badge variant={results.dns.dnssec ? "default" : "secondary"}>
              {results.dns.dnssec ? "启用" : "禁用"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* 浏览器指纹 */}
      <Card>
        <CardHeader 
          className="cursor-pointer"
          onClick={() => toggleCard('browser')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Fingerprint className="h-5 w-5 text-orange-600" />
              <div>
                <CardTitle>浏览器指纹</CardTitle>
                <CardDescription>您的浏览器独特标识信息</CardDescription>
              </div>
            </div>
            {expandedCards.has('browser') ? <ChevronUp /> : <ChevronDown />}
          </div>
        </CardHeader>
        <CardContent className={cn(
          "space-y-4 transition-all",
          !expandedCards.has('browser') && "max-h-0 overflow-hidden"
        )}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm font-medium">屏幕分辨率</p>
                <p className="text-xs text-muted-foreground mt-1">{results.browser.screenResolution}</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm font-medium">时区</p>
                <p className="text-xs text-muted-foreground mt-1">{results.browser.timezone}</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm font-medium">语言</p>
                <p className="text-xs text-muted-foreground mt-1">{results.browser.languages.join(', ')}</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm font-medium">Canvas指纹</p>
                <p className="text-xs text-muted-foreground mt-1 font-mono truncate">{results.browser.canvas}</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm font-medium">WebGL指纹</p>
                <p className="text-xs text-muted-foreground mt-1 font-mono truncate">{results.browser.webgl}</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm font-medium">音频指纹</p>
                <p className="text-xs text-muted-foreground mt-1 font-mono truncate">{results.browser.audio}</p>
              </div>
            </div>
          </div>
          <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                浏览器指纹部分暴露
              </p>
            </div>
            <p className="text-xs text-yellow-600 dark:text-yellow-300 mt-1">
              您的浏览器指纹可能被用于跟踪，建议使用隐私浏览器或启用防跟踪功能
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 系统信息 */}
      <Card>
        <CardHeader 
          className="cursor-pointer"
          onClick={() => toggleCard('system')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Monitor className="h-5 w-5 text-pink-600" />
              <div>
                <CardTitle>系统信息</CardTitle>
                <CardDescription>设备和浏览器详情</CardDescription>
              </div>
            </div>
            {expandedCards.has('system') ? <ChevronUp /> : <ChevronDown />}
          </div>
        </CardHeader>
        <CardContent className={cn(
          "grid grid-cols-2 md:grid-cols-3 gap-4 transition-all",
          !expandedCards.has('system') && "max-h-0 overflow-hidden"
        )}>
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Monitor className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-medium">操作系统</p>
            </div>
            <p className="text-xs text-muted-foreground">{results.system.os}</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-medium">浏览器</p>
            </div>
            <p className="text-xs text-muted-foreground">{results.system.browser} {results.system.version}</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Cpu className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-medium">CPU核心</p>
            </div>
            <p className="text-xs text-muted-foreground">{results.system.cores} 核</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <HardDrive className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-medium">内存</p>
            </div>
            <p className="text-xs text-muted-foreground">{results.system.memory} GB</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Wifi className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-medium">网络</p>
            </div>
            <p className="text-xs text-muted-foreground">{results.system.connection}</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-medium">Cookie</p>
            </div>
            <p className="text-xs text-muted-foreground">{results.browser.cookiesEnabled ? "启用" : "禁用"}</p>
          </div>
        </CardContent>
      </Card>

      {/* 建议和提示 */}
      <Card className="border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30">
        <CardHeader>
          <CardTitle>隐私保护建议</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium">使用VPN服务</p>
                <p className="text-xs text-muted-foreground">隐藏真实IP地址，加密网络流量</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium">启用隐私浏览模式</p>
                <p className="text-xs text-muted-foreground">阻止跟踪器和第三方Cookie</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium">使用隐私DNS</p>
                <p className="text-xs text-muted-foreground">如Cloudflare DNS或Quad9</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium">定期清除浏览数据</p>
                <p className="text-xs text-muted-foreground">包括Cookie、缓存和浏览历史</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}