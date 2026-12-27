import { useEffect, useRef, useState } from 'react'

/**
 * 元素进入视口时返回 visible=true。
 * 用 React state 而不是直接改 className —— 否则组件重渲染时
 * React 会把动画 class 覆盖掉，整块内容会变透明。
 */
export function useReveal({ once = true, rootMargin = '0px 0px -10% 0px', threshold = 0.06 } = {}) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true)
            if (once) io.disconnect()
          } else if (!once) {
            setVisible(false)
          }
        })
      },
      { rootMargin, threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [once, rootMargin, threshold])

  return [ref, visible]
}
