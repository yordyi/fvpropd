"use client"

import { motion } from "framer-motion"
import { ReactNode, forwardRef } from "react"
import { Button, ButtonProps } from "@workspace/ui/components/button"
import { cn } from "@/lib/utils"

interface SmoothButtonProps extends ButtonProps {
  children: ReactNode
  haptic?: boolean // 触觉反馈模拟
}

const SmoothButton = forwardRef<HTMLButtonElement, SmoothButtonProps>(({
  children,
  className,
  haptic = true,
  disabled,
  onClick,
  ...props
}, ref) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // 模拟触觉反馈（通过视觉效果）
    if (haptic && !disabled) {
      // 可以在这里添加振动API调用（如果支持）
      if (navigator.vibrate) {
        navigator.vibrate(10)
      }
    }
    onClick?.(e)
  }

  return (
    <motion.div
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 25,
        mass: 0.5,
        duration: 0.15
      }}
    >
      <Button
        ref={ref}
        className={cn(
          "transition-all duration-200 ease-out",
          "shadow-sm hover:shadow-md",
          "active:shadow-sm",
          !disabled && "hover:brightness-105",
          className
        )}
        disabled={disabled}
        onClick={handleClick}
        {...props}
      >
        {children}
      </Button>
    </motion.div>
  )
})

SmoothButton.displayName = "SmoothButton"

export { SmoothButton, type SmoothButtonProps }