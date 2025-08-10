"use client"

import * as React from "react"
import { 
  GalleryVerticalEnd,
  Home,
  Shield,
  Globe,
  Wifi,
  Fingerprint,
  Monitor,
  Settings,
  FileText,
  MessageSquare,
  CreditCard,
  BarChart3
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { SidebarOptInForm } from "@/components/sidebar-opt-in-form"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@workspace/ui/components/sidebar"

// Privacy detection navigation data
const data = {
  navMain: [
    {
      title: "隐私检测",
      url: "/privacy-check",
      icon: Shield,
      items: [
        {
          title: "综合检测",
          url: "/privacy-check",
          isActive: true,
        },
        {
          title: "IP检测",
          url: "/privacy-check?tab=ip",
        },
        {
          title: "WebRTC检测",
          url: "/privacy-check?tab=webrtc",
        },
        {
          title: "DNS检测", 
          url: "/privacy-check?tab=dns",
        },
        {
          title: "浏览器指纹",
          url: "/privacy-check?tab=fingerprint",
        },
        {
          title: "系统信息",
          url: "/privacy-check?tab=system",
        },
        {
          title: "隐私评分",
          url: "/privacy-check?tab=score",
        },
      ],
    },
    {
      title: "网络信息",
      url: "#",
      icon: Globe,
      items: [
        {
          title: "IP地理位置",
          url: "/network/geolocation",
        },
        {
          title: "连接类型",
          url: "/network/connection",
        },
        {
          title: "ISP信息",
          url: "/network/isp",
        },
        {
          title: "DNS配置",
          url: "/network/dns",
        },
      ],
    },
    {
      title: "安全分析",
      url: "#",
      icon: BarChart3,
      items: [
        {
          title: "威胁检测",
          url: "/security/threats",
        },
        {
          title: "隐私风险",
          url: "/security/privacy-risks",
        },
        {
          title: "历史记录",
          url: "/security/history",
        },
        {
          title: "安全建议",
          url: "/security/recommendations",
        },
      ],
    },
    {
      title: "工具箱",
      url: "#",
      icon: Monitor,
      items: [
        {
          title: "IP查询工具",
          url: "/tools/ip-lookup",
        },
        {
          title: "端口扫描",
          url: "/tools/port-scan",
        },
        {
          title: "DNS查询",
          url: "/tools/dns-lookup",
        },
        {
          title: "网络测速",
          url: "/tools/speed-test",
        },
      ],
    },
    {
      title: "设置中心",
      url: "#",
      icon: Settings,
      items: [
        {
          title: "检测设置",
          url: "/settings/detection",
        },
        {
          title: "隐私设置",
          url: "/settings/privacy",
        },
        {
          title: "通知设置",
          url: "/settings/notifications",
        },
        {
          title: "账户安全",
          url: "/settings/security",
        },
      ],
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="/">
                <div className="bg-gradient-to-br from-primary to-accent text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg shadow-md">
                  <span className="text-lg font-bold">FV</span>
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">FV Pro</span>
                  <span className="text-xs text-muted-foreground">管理系统</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <div className="p-1">
          <SidebarOptInForm />
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
