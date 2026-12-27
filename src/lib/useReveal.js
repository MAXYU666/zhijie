import { useEffect, useLayoutEffect, useRef, useState } from 'react'

/**
 * 元素进入视口时返回 visible=true。
 *
 * 两套机制同时跑：
 *  1) IntersectionObserver 负责正常滚动时的入场；
 *  2) 一个共享的滚动兜底扫描：快速滑动 / 触控板甩动 / 锚点跳转时，
 *     元素可能整块从视口下方"跳"到上方，观察器一帧都没采样到，
 *     结果就永久停在透明状态。兜底每帧检查几何位置，一旦跑到视口内就放行。
 *
 * 用 React state 而不是直接改 className —— 否则组件重渲染时
 * React 会把动画 class 覆盖掉，整块内容会变透明。
 */

const ENTER_RATIO = 0.92 // 元素顶部进入视口下 92% 处即算"看到了"

const registry = new Set()
let ticking = false

function sweep() {
  ticking = false
  const limit = window.innerHeight * ENTER_RATIO
  for (const item of registry) {
    const el = item.el
    if (!el || !el.isConnected) {
      registry.delete(item)
      continue
    }
    const b = el.getBoundingClientRect()
    if (b.top < limit && b.bottom > 0) {
      registry.delete(item)
      item.fire()
    }
  }
}

function schedule() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(sweep)
}

if (typeof window !== 'undefined') {
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
}

export function useReveal({ rootMargin = '0px 0px -8% 0px', threshold = 0.04 } = {}) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  /* 首屏内的块直接放出来：避免观察器还没回调时先闪一下空白 */
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const b = el.getBoundingClientRect()
    if (b.top < window.innerHeight * ENTER_RATIO && b.bottom > 0) setVisible(true)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const fire = () => setVisible(true)
    const item = { el, fire }
    registry.add(item)
    schedule() // 挂载后立刻校准一次

    let io
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              registry.delete(item)
              fire()
              io.disconnect()
            }
          })
        },
        { rootMargin, threshold },
      )
      io.observe(el)
    } else {
      registry.delete(item)
      fire()
    }

    return () => {
      registry.delete(item)
      if (io) io.disconnect()
    }
  }, [rootMargin, threshold])

  return [ref, visible]
}
