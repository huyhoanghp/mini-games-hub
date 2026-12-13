import type { SwipeVector } from '../launch'

export interface SwipeInputOptions {
  element: HTMLElement
  onSwipe: (swipe: SwipeVector) => void
  onAim?: (swipe: SwipeVector | null) => void
  minLength?: number
}

interface PointerSample {
  x: number
  y: number
  t: number
}

function vectorFrom(
  start: PointerSample,
  x: number,
  y: number,
  t: number
): SwipeVector {
  const dx = x - start.x
  const dy = y - start.y
  const duration = Math.max(t - start.t, 1)
  const length = Math.hypot(dx, dy)
  return { dx, dy, duration, length, speed: length / duration }
}

export function attachSwipeInput(options: SwipeInputOptions): () => void {
  const { element } = options
  const minLength = options.minLength ?? 40
  let start: PointerSample | null = null

  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    start = { x: e.clientX, y: e.clientY, t: performance.now() }
    try {
      element.setPointerCapture?.(e.pointerId)
    } catch {
      /* ignore */
    }
    options.onAim?.(null)
  }

  const onMove = (e: PointerEvent) => {
    if (!start) return
    const v = vectorFrom(start, e.clientX, e.clientY, performance.now())
    options.onAim?.(v.dy < 0 && v.length >= minLength ? v : null)
  }

  const onUp = (e: PointerEvent) => {
    if (!start) return
    const v = vectorFrom(start, e.clientX, e.clientY, performance.now())
    start = null
    options.onAim?.(null)
    if (v.dy < 0 && v.length >= minLength) {
      options.onSwipe(v)
    }
  }

  const onCancel = () => {
    start = null
    options.onAim?.(null)
  }

  element.addEventListener('pointerdown', onDown as EventListener)
  element.addEventListener('pointermove', onMove as EventListener)
  element.addEventListener('pointerup', onUp as EventListener)
  element.addEventListener('pointercancel', onCancel as EventListener)

  return () => {
    element.removeEventListener('pointerdown', onDown as EventListener)
    element.removeEventListener('pointermove', onMove as EventListener)
    element.removeEventListener('pointerup', onUp as EventListener)
    element.removeEventListener('pointercancel', onCancel as EventListener)
  }
}
