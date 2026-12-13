// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { attachSwipeInput } from './swipeInput'

function fire(el: Element, type: string, x: number, y: number): void {
  const e = new Event(type, { bubbles: true })
  Object.defineProperty(e, 'clientX', { value: x })
  Object.defineProperty(e, 'clientY', { value: y })
  Object.defineProperty(e, 'pointerType', { value: 'touch' })
  Object.defineProperty(e, 'button', { value: 0 })
  el.dispatchEvent(e)
}

describe('SWIPE — input module', () => {
  it('SWIPE-01: chuỗi pointer events → vector vuốt đúng', () => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    const onSwipe = vi.fn()
    const detach = attachSwipeInput({ element: el, onSwipe })
    fire(el, 'pointerdown', 195, 700)
    fire(el, 'pointermove', 195, 520)
    fire(el, 'pointerup', 195, 330)
    detach()
    expect(onSwipe).toHaveBeenCalledTimes(1)
    const v = onSwipe.mock.calls[0][0]
    expect(v.dy).toBe(-370)
    expect(v.dx).toBe(0)
    expect(v.length).toBeCloseTo(370, 5)
    expect(v.speed).toBeGreaterThan(0)
  })

  it('SWIPE-02: vuốt xuống (dy > 0) KHÔNG tạo cú ném', () => {
    const el = document.createElement('div')
    const onSwipe = vi.fn()
    const detach = attachSwipeInput({ element: el, onSwipe })
    fire(el, 'pointerdown', 195, 300)
    fire(el, 'pointerup', 195, 600)
    detach()
    expect(onSwipe).not.toHaveBeenCalled()
  })

  it('SWIPE-03: tap ngắn (< 40px) bị bỏ qua', () => {
    const el = document.createElement('div')
    const onSwipe = vi.fn()
    const detach = attachSwipeInput({ element: el, onSwipe })
    fire(el, 'pointerdown', 195, 400)
    fire(el, 'pointerup', 195, 380)
    detach()
    expect(onSwipe).not.toHaveBeenCalled()
  })

  it('SWIPE-04: pointercancel hủy cú vuốt', () => {
    const el = document.createElement('div')
    const onSwipe = vi.fn()
    const detach = attachSwipeInput({ element: el, onSwipe })
    fire(el, 'pointerdown', 195, 700)
    fire(el, 'pointercancel', 195, 330)
    fire(el, 'pointerup', 195, 330)
    detach()
    expect(onSwipe).not.toHaveBeenCalled()
  })

  it('SWIPE-05: onAim nhận vector khi kéo, null khi thả', () => {
    const el = document.createElement('div')
    const onAim = vi.fn()
    const detach = attachSwipeInput({ element: el, onSwipe: () => {}, onAim })
    fire(el, 'pointerdown', 195, 700)
    fire(el, 'pointermove', 195, 500)
    expect(onAim).toHaveBeenLastCalledWith(expect.objectContaining({ dy: -200 }))
    fire(el, 'pointerup', 195, 330)
    expect(onAim).toHaveBeenLastCalledWith(null)
    detach()
  })
})
