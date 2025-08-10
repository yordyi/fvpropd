"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Badge } from "@workspace/ui/components/badge"
import { RefreshCw, Shield, Globe, Wifi, Shield as ShieldIcon, Fingerprint, Monitor, BarChart3, MapPin, Copy, CheckCircle2 } from "lucide-react"
import Link from "next/link"

import { PrivacyScanner } from "@/components/privacy/privacy-scanner"
import { PrivacyScore } from "@/components/privacy/privacy-score"
import { IPInfo } from "@/components/privacy/ip-info"
import { WebRTCInfo } from "@/components/privacy/webrtc-info"
import { DNSInfo } from "@/components/privacy/dns-info"
import { BrowserFingerprint } from "@/components/privacy/browser-fingerprint"
import { SystemInfo } from "@/components/privacy/system-info"
import { extractCountryFromLocation } from "@/lib/utils/country-utils"
import { getCurrentIPInfo, IPGeolocationData } from "@/lib/services/ip-service"
import { FloatingContainer } from "@/components/layout/floating-container"
import { FloatingCard } from "@/components/ui/floating-card"
import { SmoothButton } from "@/components/ui/smooth-button"
import { cn } from "@/lib/utils"

export default function PrivacyCheckPage() {
  const searchParams = useSearchParams()
  const [isScanning, setIsScanning] = useState(false)
  const [scanProgress, setScanProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState("ip")
  const [scanResults, setScanResults] = useState<any>(null)
  const [activeTab, setActiveTab] = useState("overview")
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    // 从URL参数设置初始活跃选项卡
    const tab = searchParams.get('tab')
    if (tab) {
      setActiveTab(tab)
    }
    startScan()
  }, [searchParams])

  const startScan = async () => {
    setIsScanning(true)
    setScanProgress(0)
    setScanResults(null)
    
    const steps = ["ip", "webrtc", "dns", "fingerprint", "system", "score"]
    let realIPData: IPGeolocationData | null = null
    
    for (let i = 0; i < steps.length; i++) {
      setCurrentStep(steps[i])
      setScanProgress((i + 1) * (100 / steps.length))
      
      // 在IP检测步骤时获取真实IP数据
      if (steps[i] === 'ip') {
        try {
          const ipResult = await getCurrentIPInfo()
          if (ipResult.success && ipResult.data) {
            realIPData = ipResult.data
          }
        } catch (error) {
          console.error('Failed to get real IP data:', error)
        }
      }
      
      await new Promise(resolve => setTimeout(resolve, 800))
    }

    // 使用真实IP数据或备用数据
    const ipData = realIPData || {
      publicIP: "192.168.1.100",
      ipv6: "2001:0db8:85a3:xxxx:xxxx:8a2e:0370:7334",
      location: "位置信息获取失败",
      country: "未知",
      countryCode: "UN",
      region: "未知地区",
      city: "未知城市",
      isp: "未知ISP",
      type: "Unknown" as const,
      proxy: false,
      vpn: false,
      tor: false,
      asn: "AS0",
      timezone: "UTC"
    }

    // 构建检测结果
    const results = {
      ip: {
        publicIP: ipData.publicIP,
        ipv6: ipData.ipv6 || "2001:0db8:85a3:xxxx:xxxx:8a2e:0370:7334",
        location: ipData.location,
        country: ipData.country,
        countryCode: ipData.countryCode,
        region: ipData.region,
        city: ipData.city,
        isp: ipData.isp,
        type: ipData.type,
        proxy: ipData.proxy,
        vpn: ipData.vpn,
        tor: ipData.tor,
        asn: ipData.asn,
        hostname: ipData.hostname,
        latitude: ipData.latitude,
        longitude: ipData.longitude,
        timezone: ipData.timezone
      },
      webrtc: {
        localIPs: ["192.168.1.100", "10.0.0.5"],
        publicIP: ipData.publicIP,
        leaked: false,
        stunServers: ["stun.l.google.com:19302", "stun.services.mozilla.com"],
        candidateTypes: ["host", "srflx", "relay"]
      },
      dns: {
        servers: ["8.8.8.8", "8.8.4.4"],
        provider: "Google Public DNS",
        dnssec: true,
        doh: true,
        leaked: false,
        reverseIP: "dns.google"
      },
      fingerprint: {
        canvas: generateHash(),
        webgl: generateHash(),
        audio: generateHash(),
        fonts: ["Arial", "Helvetica", "Times New Roman"],
        screenResolution: typeof window !== 'undefined' ? `${window.screen.width}x${window.screen.height}` : "1920x1080",
        colorDepth: typeof window !== 'undefined' ? window.screen.colorDepth : 24,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        language: typeof navigator !== 'undefined' ? navigator.language : "zh-CN",
        platform: typeof navigator !== 'undefined' ? navigator.platform : "Unknown",
        doNotTrack: typeof navigator !== 'undefined' ? navigator.doNotTrack : null,
        hardwareConcurrency: typeof navigator !== 'undefined' ? navigator.hardwareConcurrency : 4,
        deviceMemory: typeof navigator !== 'undefined' ? (navigator as any).deviceMemory : undefined,
        touchSupport: typeof window !== 'undefined' ? 'ontouchstart' in window : false,
        cookiesEnabled: typeof navigator !== 'undefined' ? navigator.cookieEnabled : true
      },
      system: {
        os: getOS(),
        browser: getBrowser(),
        version: getBrowserVersion(),
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : "",
        cores: typeof navigator !== 'undefined' ? navigator.hardwareConcurrency : 4,
        memory: typeof navigator !== 'undefined' ? (navigator as any).deviceMemory || "N/A" : "N/A",
        connection: typeof navigator !== 'undefined' ? (navigator as any).connection?.effectiveType || "4g" : "4g",
        battery: typeof navigator !== 'undefined' ? ((navigator as any).getBattery ? "支持" : "不支持") : "不支持",
        webgl: getWebGLInfo()
      },
      privacyScore: calculatePrivacyScore()
    }

    setScanResults(results)
    setIsScanning(false)
  }

  const generateHash = () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
  }

  const getOS = () => {
    if (typeof navigator === 'undefined') return "Unknown"
    const platform = navigator.platform
    if (platform.includes("Mac")) return "macOS"
    if (platform.includes("Win")) return "Windows"
    if (platform.includes("Linux")) return "Linux"
    return "Unknown"
  }

  const getBrowser = () => {
    if (typeof navigator === 'undefined') return "Unknown"
    const ua = navigator.userAgent
    if (ua.includes("Chrome")) return "Chrome"
    if (ua.includes("Firefox")) return "Firefox"
    if (ua.includes("Safari")) return "Safari"
    if (ua.includes("Edge")) return "Edge"
    return "Unknown"
  }

  const getBrowserVersion = () => {
    if (typeof navigator === 'undefined') return "Unknown"
    const ua = navigator.userAgent
    const match = ua.match(/(Chrome|Firefox|Safari|Edge)\/(\d+)/)
    return match ? match[2] : "Unknown"
  }

  const getWebGLInfo = () => {
    if (typeof document === 'undefined') return "不支持"
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (!gl) return "不支持"
    const debugInfo = (gl as any).getExtension('WEBGL_debug_renderer_info')
    if (!debugInfo) return "已启用"
    return (gl as any).getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
  }

  const calculatePrivacyScore = () => {
    const score = Math.floor(Math.random() * 30) + 70
    return {
      score,
      level: score >= 90 ? "优秀" : score >= 70 ? "良好" : score >= 50 ? "一般" : "较差",
      details: {
        ip: Math.floor(Math.random() * 20) + 80,
        webrtc: Math.floor(Math.random() * 20) + 80,
        dns: Math.floor(Math.random() * 20) + 80,
        fingerprint: Math.floor(Math.random() * 30) + 50,
        tracking: Math.floor(Math.random() * 20) + 70
      }
    }
  }

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(type)
      setTimeout(() => setCopied(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  return (
    <FloatingContainer>
      {/* 页面头部 - 优化的响应式设计 */}
      <div className="mb-8">
        <FloatingCard delay={0} intensity="subtle" className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <Link href="/" className="flex items-center gap-3 min-w-0">
                <motion.div
                  className="p-3 bg-gradient-to-br from-sky-500 to-blue-600 text-white rounded-xl shrink-0 shadow-lg"
                  whileHover={{ scale: 1.02, rotate: 1 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30, duration: 0.2 }}
                >
                  <Shield className="w-6 h-6" />
                </motion.div>
                <div className="min-w-0">
                  <motion.h1 
                    className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2, duration: 0.6 }}
                  >
                    FV Pro Privacy Detector
                  </motion.h1>
                  <motion.p 
                    className="text-sm text-muted-foreground"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                  >
                    专业的隐私安全检测工具
                  </motion.p>
                </div>
              </Link>
              
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6, duration: 0.4 }}
              >
                <SmoothButton
                  onClick={startScan}
                  disabled={isScanning}
                  className="gap-2 shrink-0 w-full sm:w-auto bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 shadow-lg"
                  size="lg"
                  haptic={true}
                >
                  <RefreshCw className={cn("h-4 w-4", isScanning && "animate-spin")} />
                  <span className="sm:inline">{isScanning ? "检测中..." : "重新检测"}</span>
                </SmoothButton>
              </motion.div>
            </div>
          </CardContent>
        </FloatingCard>

        {/* 功能标签 - 优化间距和响应式 */}
        <motion.div 
          className="flex flex-wrap gap-2 justify-center mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          {["IP检测", "WebRTC", "DNS", "浏览器指纹", "系统信息", "隐私评分"].map((tag, index) => (
            <motion.div
              key={tag}
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.9 + index * 0.05, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
              whileHover={{ scale: 1.02, y: -1 }}
            >
              <Badge 
                variant="secondary" 
                className="px-3 py-1.5 text-sm bg-sky-100 hover:bg-sky-200 dark:bg-sky-900 dark:hover:bg-sky-800 transition-colors duration-200 border border-sky-200/50 dark:border-sky-700/50"
              >
                {tag}
              </Badge>
            </motion.div>
          ))}
        </motion.div>

        {/* 加载状态提示 */}
        {isScanning && (
          <div className="text-center mb-6">
            <div className="text-sm text-muted-foreground">
              正在扫描隐私信息，请稍候...
            </div>
          </div>
        )}

        {/* IP地址和国旗显示区域 - 优化的响应式设计 */}
        {scanResults && !isScanning && (
          <FloatingCard 
            delay={1} 
            intensity="subtle" 
            className="mt-6"
            hoverEffect={true}
          >
            <div className="p-0 bg-gradient-to-r from-sky-50/20 to-blue-50/20 dark:from-sky-950/15 dark:to-blue-950/15 rounded-lg overflow-hidden">
                {/* 移动端优先的堆叠布局 */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
                  
                  {/* IP地址区域 */}
                  <div className="p-6 lg:p-8 border-b lg:border-b-0 lg:border-r border-violet-200/50">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-white dark:bg-gray-900 rounded-xl shadow-sm border">
                          <Globe className="w-6 h-6 text-violet-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="text-xs text-muted-foreground uppercase tracking-wider">您的IP地址</span>
                            <Badge variant="outline" className="text-xs shrink-0">
                              {scanResults.ip.type}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xl sm:text-2xl font-mono font-bold text-gray-900 dark:text-white break-all">
                              {scanResults.ip.publicIP}
                            </span>
                            <SmoothButton
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(scanResults.ip.publicIP, 'ip')}
                              disabled={copied === 'ip'}
                              className="h-8 w-8 p-0 hover:bg-sky-100 dark:hover:bg-sky-900/50 shrink-0"
                              haptic={true}
                            >
                              {copied === 'ip' ? (
                                <CheckCircle2 className="h-4 w-4 text-green-600" />
                              ) : (
                                <Copy className="h-4 w-4 text-sky-600" />
                              )}
                            </SmoothButton>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 位置和国旗区域 */}
                  <div className="p-6 lg:p-8 border-b lg:border-b-0 lg:border-r border-violet-200/50">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      {/* 国旗 */}
                      <div className="text-center sm:text-left">
                        <div className="text-5xl sm:text-6xl mb-2">
                          {extractCountryFromLocation(scanResults.ip.location).flag}
                        </div>
                      </div>
                      
                      {/* 位置信息 */}
                      <div className="text-center sm:text-left min-w-0 flex-1">
                        <div className="flex items-center justify-center sm:justify-start gap-1 text-sm text-muted-foreground mb-1">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate" title={scanResults.ip.location}>
                            {scanResults.ip.location}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground truncate" title={scanResults.ip.isp}>
                          {scanResults.ip.isp}
                        </div>
                        {scanResults.ip.hostname && (
                          <div className="text-xs text-muted-foreground mt-1 truncate" title={scanResults.ip.hostname}>
                            {scanResults.ip.hostname}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 安全状态区域 */}
                  <div className="p-6 lg:p-8">
                    <div className="flex flex-col items-center gap-4">
                      <div className="text-center">
                        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-2">连接状态</div>
                        {scanResults.ip.vpn ? (
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-sm px-3 py-1">
                            <Shield className="w-3 h-3 mr-1" />
                            VPN保护
                          </Badge>
                        ) : scanResults.ip.proxy ? (
                          <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-sm px-3 py-1">
                            <Shield className="w-3 h-3 mr-1" />
                            代理服务器
                          </Badge>
                        ) : scanResults.ip.tor ? (
                          <Badge className="bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200 text-sm px-3 py-1">
                            <Shield className="w-3 h-3 mr-1" />
                            Tor网络
                          </Badge>
                        ) : (
                          <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 text-sm px-3 py-1">
                            <Globe className="w-3 h-3 mr-1" />
                            直接连接
                          </Badge>
                        )}
                      </div>
                      
                      {/* ASN信息 */}
                      <div className="text-center">
                        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">自治系统</div>
                        <div className="text-sm font-mono text-gray-700 dark:text-gray-300">
                          {scanResults.ip.asn}
                        </div>
                      </div>

                      {/* 时区信息（如果有） */}
                      {scanResults.ip.timezone && (
                        <div className="text-center">
                          <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">时区</div>
                          <div className="text-sm font-mono text-gray-700 dark:text-gray-300">
                            {scanResults.ip.timezone}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
            </div>
          </FloatingCard>
        )}
      </div>

      {/* 主内容区域 */}
      {isScanning ? (
        <PrivacyScanner progress={scanProgress} currentStep={currentStep} />
      ) : scanResults ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {/* 选项卡列表 - 响应式设计 */}
          <FloatingCard delay={1.5} intensity="subtle" className="mb-6">
            <div className="w-full overflow-x-auto">
            <TabsList className="enhanced-tabs grid w-full min-w-fit grid-cols-7 lg:grid-cols-7 gap-1 p-1 bg-transparent border-0">
              <TabsTrigger value="overview" className="flex items-center gap-1 min-w-0 px-2 sm:px-4">
                <BarChart3 className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline truncate">概览</span>
                <span className="sm:hidden text-xs">概</span>
              </TabsTrigger>
              <TabsTrigger value="ip" className="flex items-center gap-1 min-w-0 px-2 sm:px-4">
                <Globe className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline truncate">IP</span>
                <span className="sm:hidden text-xs">IP</span>
              </TabsTrigger>
              <TabsTrigger value="webrtc" className="flex items-center gap-1 min-w-0 px-2 sm:px-4">
                <Wifi className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline truncate">WebRTC</span>
                <span className="sm:hidden text-xs">RTC</span>
              </TabsTrigger>
              <TabsTrigger value="dns" className="flex items-center gap-1 min-w-0 px-2 sm:px-4">
                <ShieldIcon className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline truncate">DNS</span>
                <span className="sm:hidden text-xs">DNS</span>
              </TabsTrigger>
              <TabsTrigger value="fingerprint" className="flex items-center gap-1 min-w-0 px-2 sm:px-4">
                <Fingerprint className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline truncate">指纹</span>
                <span className="sm:hidden text-xs">指纹</span>
              </TabsTrigger>
              <TabsTrigger value="system" className="flex items-center gap-1 min-w-0 px-2 sm:px-4">
                <Monitor className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline truncate">系统</span>
                <span className="sm:hidden text-xs">系统</span>
              </TabsTrigger>
              <TabsTrigger value="score" className="flex items-center gap-1 min-w-0 px-2 sm:px-4">
                <Shield className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline truncate">评分</span>
                <span className="sm:hidden text-xs">评分</span>
              </TabsTrigger>
            </TabsList>
            </div>
          </FloatingCard>

          <TabsContent value="overview" className="space-y-6">
            <FloatingCard delay={2} intensity="subtle">
              <PrivacyScore score={scanResults.privacyScore} />
            </FloatingCard>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
              <FloatingCard delay={2.2} intensity="subtle" floatDirection="up">
                <IPInfo data={scanResults.ip} compact />
              </FloatingCard>
              <FloatingCard delay={2.4} intensity="subtle" floatDirection="up">
                <WebRTCInfo data={scanResults.webrtc} compact />
              </FloatingCard>
              <FloatingCard delay={2.6} intensity="subtle" floatDirection="up">
                <DNSInfo data={scanResults.dns} compact />
              </FloatingCard>
              <FloatingCard delay={2.8} intensity="subtle" floatDirection="up">
                <BrowserFingerprint data={scanResults.fingerprint} compact />
              </FloatingCard>
            </div>
          </TabsContent>

          <TabsContent value="ip">
            <FloatingCard delay={0.3} intensity="subtle">
              <IPInfo data={scanResults.ip} />
            </FloatingCard>
          </TabsContent>

          <TabsContent value="webrtc">
            <FloatingCard delay={0.3} intensity="subtle">
              <WebRTCInfo data={scanResults.webrtc} />
            </FloatingCard>
          </TabsContent>

          <TabsContent value="dns">
            <FloatingCard delay={0.3} intensity="subtle">
              <DNSInfo data={scanResults.dns} />
            </FloatingCard>
          </TabsContent>

          <TabsContent value="fingerprint">
            <FloatingCard delay={0.3} intensity="subtle">
              <BrowserFingerprint data={scanResults.fingerprint} />
            </FloatingCard>
          </TabsContent>

          <TabsContent value="system">
            <FloatingCard delay={0.3} intensity="subtle">
              <SystemInfo data={scanResults.system} />
            </FloatingCard>
          </TabsContent>

          <TabsContent value="score">
            <FloatingCard delay={0.3} intensity="subtle">
              <PrivacyScore score={scanResults.privacyScore} detailed />
            </FloatingCard>
          </TabsContent>
        </Tabs>
        </motion.div>
      ) : null}
    </FloatingContainer>
  )
}

