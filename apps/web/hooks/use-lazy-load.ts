"use client"

import { useEffect, useRef, useState } from "react"

interface UseLazyLoadOptions {
  threshold?: number
  rootMargin?: string
  once?: boolean
}

export function useLazyLoad<T extends Element>(
  options: UseLazyLoadOptions = {}
) {
  const [isVisible, setIsVisible] = useState(false)
  const [hasLoaded, setHasLoaded] = useState(false)
  const elementRef = useRef<T>(null)

  const { threshold = 0.1, rootMargin = "50px", once = true } = options

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    // 如果已经加载过且设置了once，直接返回
    if (once && hasLoaded) return

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries
        if (entry.isIntersecting) {
          setIsVisible(true)
          if (once) {
            setHasLoaded(true)
            observer.unobserve(element)
          }
        } else if (!once) {
          setIsVisible(false)
        }
      },
      {
        threshold,
        rootMargin,
      }
    )

    observer.observe(element)

    return () => {
      observer.unobserve(element)
    }
  }, [threshold, rootMargin, once, hasLoaded])

  return { elementRef, isVisible }
}