"use client"

import { motion } from "framer-motion"
import { ReactNode } from "react"
import { FloatingBackground } from "@/components/background/floating-background"

interface FloatingContainerProps {
  children: ReactNode
}

export function FloatingContainer({ children }: FloatingContainerProps) {
  return (
    <div className="relative min-h-screen">
      {/* 动态背景 */}
      <FloatingBackground />
      
      {/* 主要内容容器 */}
      <motion.div
        className="relative z-10 min-h-screen"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl">
          {children}
        </div>
      </motion.div>
      
      {/* 底部光晕效果 - 减少透明度 */}
      <div className="fixed bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-sky-100/10 to-transparent dark:from-sky-950/8 pointer-events-none z-5" />
      
      {/* 顶部光晕效果 - 减少透明度 */}
      <div className="fixed top-0 left-0 right-0 h-32 bg-gradient-to-b from-sky-100/8 to-transparent dark:from-sky-950/5 pointer-events-none z-5" />
    </div>
  )
}