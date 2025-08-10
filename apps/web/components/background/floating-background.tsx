"use client"

import { motion } from "framer-motion"
import { useEffect, useState } from "react"

interface FloatingParticle {
  id: number
  x: number
  y: number
  size: number
  delay: number
  duration: number
  color: string
}

export function FloatingBackground() {
  const [particles, setParticles] = useState<FloatingParticle[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    generateParticles()
  }, [])

  const generateParticles = () => {
    const newParticles: FloatingParticle[] = []
    const colors = [
      'rgba(59, 130, 246, 0.04)',  // sky-blue-500
      'rgba(147, 197, 253, 0.03)', // sky-blue-300
      'rgba(219, 234, 254, 0.02)', // sky-blue-100
      'rgba(37, 99, 235, 0.05)',   // blue-600
      'rgba(99, 102, 241, 0.04)',   // indigo-500
      'rgba(168, 85, 247, 0.03)',  // purple-500
    ]

    // 生成主要的悬浮粒子 - 减少数量
    for (let i = 0; i < 15; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 6 + 2,
        delay: Math.random() * 10,
        duration: Math.random() * 20 + 20,
        color: colors[Math.floor(Math.random() * colors.length)]
      })
    }

    // 生成较大的装饰性圆圈 - 减少数量和透明度
    for (let i = 15; i < 20; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 100 + 50,
        delay: Math.random() * 15,
        duration: Math.random() * 30 + 30,
        color: colors[Math.floor(Math.random() * colors.length)]
      })
    }

    setParticles(newParticles)
  }

  if (!mounted) return null

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* 主背景渐变 - 降低透明度 */}
      <div className="absolute inset-0 bg-gradient-to-br from-sky-50/10 via-blue-50/8 to-indigo-50/10 dark:from-sky-950/8 dark:via-blue-950/5 dark:to-indigo-950/8" />
      
      {/* 网格背景 - 降低透明度 */}
      <div className="absolute inset-0 bg-grid-slate-200/20 dark:bg-grid-slate-800/20" />
      
      {/* 悬浮粒子 */}
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full"
          style={{
            width: particle.size,
            height: particle.size,
            backgroundColor: particle.color,
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            filter: particle.size > 20 ? 'blur(1px)' : 'none',
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, Math.sin(particle.id) * 20, 0],
            scale: [1, 1.1, 1],
            opacity: [0.1, 0.3, 0.1],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* 动态渐变叠加层 - 减少透明度 */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-sky-100/3 to-transparent dark:via-sky-900/3"
        animate={{
          x: ['-100%', '100%'],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "linear",
        }}
      />

      {/* 装饰性几何形状 - 减少透明度 */}
      <motion.div
        className="absolute top-20 right-20 w-32 h-32 border border-sky-200/15 rounded-full dark:border-sky-700/15"
        animate={{
          rotate: 360,
          scale: [1, 1.05, 1],
        }}
        transition={{
          rotate: { duration: 50, repeat: Infinity, ease: "linear" },
          scale: { duration: 8, repeat: Infinity, ease: "easeInOut" },
        }}
      />

      <motion.div
        className="absolute bottom-32 left-16 w-24 h-24 border-2 border-blue-200/20 rounded-lg dark:border-blue-700/20"
        animate={{
          rotate: -360,
          y: [0, -10, 0],
        }}
        transition={{
          rotate: { duration: 40, repeat: Infinity, ease: "linear" },
          y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
        }}
      />

      {/* 光线效果 - 减少透明度 */}
      <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-sky-300/8 to-transparent dark:via-sky-600/8" />
      <div className="absolute top-0 right-1/3 w-px h-full bg-gradient-to-b from-transparent via-blue-300/6 to-transparent dark:via-blue-600/6" />
    </div>
  )
}