"use client"

import { motion, MotionProps } from "framer-motion"
import { ReactNode, forwardRef } from "react"
import { Card, CardProps } from "@workspace/ui/components/card"
import { cn } from "@/lib/utils"

interface FloatingCardProps extends Omit<CardProps, 'children'> {
  children: ReactNode
  delay?: number
  intensity?: 'subtle' | 'medium' | 'strong'
  hoverEffect?: boolean
  floatDirection?: 'up' | 'down' | 'left' | 'right' | 'random'
}

const FloatingCard = forwardRef<HTMLDivElement, FloatingCardProps>(({
  children,
  className,
  delay = 0,
  intensity = 'medium',
  hoverEffect = true,
  floatDirection = 'up',
  ...props
}, ref) => {
  // 根据强度设置动画参数 - 更柔和的配置
  const getAnimationConfig = () => {
    const configs = {
      subtle: { distance: 3, duration: 8, scale: 1.01 },
      medium: { distance: 5, duration: 10, scale: 1.02 },
      strong: { distance: 8, duration: 12, scale: 1.03 }
    }
    return configs[intensity]
  }

  const config = getAnimationConfig()

  // 根据方向设置动画路径
  const getFloatAnimation = () => {
    const directions = {
      up: { y: [-config.distance, config.distance] },
      down: { y: [config.distance, -config.distance] },
      left: { x: [-config.distance, config.distance] },
      right: { x: [config.distance, -config.distance] },
      random: {
        x: [
          Math.random() * config.distance - config.distance / 2,
          Math.random() * config.distance - config.distance / 2
        ],
        y: [
          Math.random() * config.distance - config.distance / 2,
          Math.random() * config.distance - config.distance / 2
        ]
      }
    }
    return directions[floatDirection]
  }

  const hoverVariants = {
    hover: {
      scale: config.scale,
      y: -2,
      boxShadow: "0 10px 25px -5px rgba(59, 130, 246, 0.15), 0 0 0 1px rgba(59, 130, 246, 0.08)",
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30,
        duration: 0.3
      }
    }
  }

  const floatVariants = {
    float: {
      ...getFloatAnimation(),
      transition: {
        duration: config.duration,
        repeat: Infinity,
        repeatType: "mirror" as const,
        ease: [0.4, 0.0, 0.2, 1], // 更柔和的缓动曲线
        delay
      }
    }
  }

  return (
    <motion.div
      ref={ref}
      className={cn(
        "relative",
        className
      )}
      variants={floatVariants}
      animate="float"
      whileHover={hoverEffect ? "hover" : undefined}
      {...(hoverEffect ? { variants: { ...floatVariants, ...hoverVariants } } : { variants: floatVariants })}
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      whileInView={{ 
        opacity: 1, 
        y: 0,
        scale: 1,
        transition: {
          duration: 0.8,
          delay: delay * 0.05,
          ease: [0.25, 0.46, 0.45, 0.94] // 柔和的缓动曲线
        }
      }}
      viewport={{ once: true, margin: "-100px", amount: 0.3 }}
    >
      <Card
        className={cn(
          "backdrop-blur-sm bg-white/95 dark:bg-gray-900/95",
          "border border-sky-200/60 dark:border-gray-700/60",
          "shadow-lg shadow-sky-500/20 dark:shadow-sky-500/10",
          "transition-all duration-300",
          "hover:bg-white/98 dark:hover:bg-gray-900/98",
          "hover:border-sky-300/80 dark:hover:border-sky-600/60",
          "hover:shadow-xl hover:shadow-sky-500/25 dark:hover:shadow-sky-500/15",
          "relative overflow-hidden"
        )}
        {...props}
      >
        {/* 内部光晕效果 - 减少透明度 */}
        <div className="absolute inset-0 bg-gradient-to-br from-sky-400/3 to-blue-600/3 dark:from-sky-400/2 dark:to-blue-600/2 pointer-events-none" />
        
        {/* 顶部高光 */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-sky-400/20 to-transparent" />
        
        {/* 主要内容 */}
        <div className="relative z-10">
          {children}
        </div>
      </Card>
    </motion.div>
  )
})

FloatingCard.displayName = "FloatingCard"

export { FloatingCard, type FloatingCardProps }