import { useEffect, useRef } from 'react'

interface LitCell {
  alpha: number
  tint: string
}

const PIXEL_TINTS = [
  '255, 255, 255',
  '222, 232, 255',
  '196, 210, 255',
  '168, 152, 255',
]

function isInsideWaveBand(nx: number, ny: number, phase = 0): number {
  const waveCenter = 0.45 + 0.22 * Math.sin(nx * Math.PI * 1.9 - 0.3 + phase)
  const halfBand = 0.27 + 0.06 * Math.cos(nx * Math.PI * 2.1 + 0.4)
  const dist = Math.abs(ny - waveCenter)
  if (dist > halfBand) return 0
  const edgeFade = 1 - Math.pow(dist / halfBand, 1.85)
  const topFade = Math.min(1, Math.max(0, (ny - 0.03) / 0.12))
  return Math.max(0, Math.min(1, edgeFade * topFade))
}

export function HeroPixelGrid({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLElement | null>
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = containerRef.current
    if (!canvas || !host) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const cellSize = 14
    const lit = new Map<string, LitCell>()

    let width = 0
    let height = 0
    let dpr = 1
    let cols = 0
    let rows = 0
    let inView = true
    let rafId = 0
    let lastTime = performance.now()
    let ambientTimer = 0
    let sweepX = 0

    function resize() {
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, Math.round(rect.width))
      height = Math.max(1, Math.round(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      cols = Math.ceil(width / cellSize)
      rows = Math.ceil(height / cellSize)
    }

    function igniteCluster(clientX: number, clientY: number, strong = true) {
      if (!canvas || cols === 0 || rows === 0) return
      const headerBottom = document.querySelector<HTMLElement>('.ics-header')?.getBoundingClientRect().bottom ?? 0
      if (clientY <= headerBottom + 8) return

      const rect = canvas.getBoundingClientRect()
      const px = clientX - rect.left
      const py = clientY - rect.top
      if (px < 0 || py < 20 || px > rect.width || py > rect.height) return

      const gx = Math.floor(px / cellSize)
      const gy = Math.floor(py / cellSize)
      const radius = strong ? 6 : 4

      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const dist = Math.hypot(dx, dy)
          if (dist > radius) continue
          const c = gx + dx
          const r = gy + dy
          if (c < 0 || c >= cols || r < 2 || r >= rows) continue

          const probability = dist < 1.6 ? 0.96 : (strong ? 0.56 : 0.44) * (1 - dist / radius)
          if (Math.random() > probability) continue

          const key = `${c},${r}`
          const strength = (1 - dist / (radius + 0.6)) * (strong ? 0.95 : 0.72)
          const existing = lit.get(key)
          lit.set(key, {
            alpha: Math.max(existing?.alpha ?? 0, strength),
            tint: PIXEL_TINTS[(c * 7 + r * 13) % PIXEL_TINTS.length],
          })
        }
      }
    }

    function igniteWavePulse() {
      if (cols === 0 || rows <= 2) return
      sweepX = (sweepX + 0.045) % 1
      const cBase = Math.floor(sweepX * cols)
      const waveCenter = 0.45 + 0.22 * Math.sin(sweepX * Math.PI * 1.9 - 0.3)
      const rBase = Math.floor(waveCenter * rows + (Math.random() - 0.5) * rows * 0.22)

      for (let i = 0; i < 6; i++) {
        const c = Math.max(0, Math.min(cols - 1, cBase + Math.floor((Math.random() - 0.5) * 7)))
        const r = Math.max(2, Math.min(rows - 1, rBase + Math.floor((Math.random() - 0.5) * 6)))
        const key = `${c},${r}`
        lit.set(key, {
          alpha: 0.42 + Math.random() * 0.46,
          tint: PIXEL_TINTS[(c + r) % PIXEL_TINTS.length],
        })
      }

      // Secondary random subtle shimmer across grid
      for (let i = 0; i < 3; i++) {
        const rc = Math.floor(Math.random() * cols)
        const nx = (rc + 0.5) / cols
        const wc = 0.45 + 0.22 * Math.sin(nx * Math.PI * 1.9 - 0.3)
        const rr = Math.max(
          2,
          Math.min(rows - 1, Math.floor((wc + (Math.random() - 0.5) * 0.32) * rows)),
        )
        lit.set(`${rc},${rr}`, {
          alpha: 0.35 + Math.random() * 0.4,
          tint: PIXEL_TINTS[(rc * 3 + rr) % PIXEL_TINTS.length],
        })
      }
    }

    function drawFrame(now: number) {
      if (!ctx) return
      const dt = Math.min(0.064, (now - lastTime) / 1000)
      lastTime = now

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // Subtle architectural wave mesh of square grid cells
      for (let c = 0; c < cols; c++) {
        const nx = (c + 0.5) / Math.max(1, cols)
        const x = c * cellSize
        for (let r = 0; r < rows; r++) {
          const ny = (r + 0.5) / Math.max(1, rows)
          const mask = isInsideWaveBand(nx, ny)
          if (mask <= 0.03) continue

          const y = r * cellSize
          const lineAlpha = 0.115 * mask
          ctx.strokeStyle = `rgba(255, 255, 255, ${lineAlpha.toFixed(3)})`
          ctx.lineWidth = 0.75
          ctx.strokeRect(x + 0.5, y + 0.5, cellSize - 1, cellSize - 1)
        }
      }

      if (!reducedMotion) {
        ambientTimer += dt
        if (ambientTimer > 0.11) {
          ambientTimer = 0
          igniteWavePulse()
        }

        for (const [key, cell] of lit) {
          const [cs, rs] = key.split(',')
          const x = Number(cs) * cellSize
          const y = Number(rs) * cellSize
          ctx.fillStyle = `rgba(${cell.tint}, ${(cell.alpha * 0.92).toFixed(3)})`
          ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2)

          cell.alpha -= dt * 0.85
          if (cell.alpha <= 0.015) {
            lit.delete(key)
          }
        }
      }

      if (inView && !reducedMotion) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    function onPointerMove(e: PointerEvent) {
      if (reducedMotion || e.pointerType === 'touch') return
      if (e.target instanceof Element && e.target.closest('.ics-header')) return
      igniteCluster(e.clientX, e.clientY, true)
    }

    resize()
    if (!reducedMotion) {
      for (let i = 0; i < 6; i++) igniteWavePulse()
    }
    drawFrame(performance.now())

    const ro = new ResizeObserver(() => {
      resize()
      if (reducedMotion) drawFrame(performance.now())
    })
    ro.observe(canvas)

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true
        if (visible && !inView && !reducedMotion) {
          inView = true
          lastTime = performance.now()
          rafId = requestAnimationFrame(drawFrame)
        } else {
          inView = visible
        }
      },
      { threshold: 0.02 },
    )
    io.observe(host)

    window.addEventListener('pointermove', onPointerMove, { passive: true })

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [containerRef])

  return <canvas ref={canvasRef} className="hero-pixel-grid" aria-hidden="true" />
}
