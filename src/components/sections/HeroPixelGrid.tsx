import { useEffect, useRef } from 'react'

interface LitCell {
  alpha: number
  tint: string
}

const PIXEL_TINTS = [
  '255, 255, 255',
  '214, 224, 255',
  '143, 120, 250',
  '196, 210, 255',
]

function isInsideWaveBand(nx: number, ny: number): number {
  const waveCenter = 0.44 + 0.23 * Math.sin(nx * Math.PI * 1.85 - 0.35)
  const halfBand = 0.21 + 0.055 * Math.cos(nx * Math.PI * 2.1 + 0.4)
  const dist = Math.abs(ny - waveCenter)
  if (dist > halfBand) return 0
  const edgeFade = 1 - Math.pow(dist / halfBand, 1.8)
  return Math.max(0, Math.min(1, edgeFade))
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
    const cellSize = 13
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

    function resize() {
      if (!canvas || !host) return
      const rect = host.getBoundingClientRect()
      width = Math.max(1, Math.round(rect.width))
      height = Math.max(1, Math.round(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      cols = Math.ceil(width / cellSize)
      rows = Math.ceil(height / cellSize)
    }

    function igniteCluster(clientX: number, clientY: number) {
      if (!host) return
      const rect = host.getBoundingClientRect()
      const px = clientX - rect.left
      const py = clientY - rect.top
      const gx = Math.floor(px / cellSize)
      const gy = Math.floor(py / cellSize)
      const radius = 6

      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const dist = Math.hypot(dx, dy)
          if (dist > radius) continue
          const c = gx + dx
          const r = gy + dy
          if (c < 0 || c >= cols || r < 0 || r >= rows) continue

          const nx = (c + 0.5) / Math.max(1, cols)
          const ny = (r + 0.5) / Math.max(1, rows)
          const mask = isInsideWaveBand(nx, ny)
          if (mask <= 0.04) continue

          const probability = dist < 1.6 ? 0.94 : 0.48 * (1 - dist / radius)
          if (Math.random() > probability) continue

          const key = `${c},${r}`
          const strength = (1 - dist / (radius + 0.5)) * (0.62 + Math.random() * 0.36) * Math.max(0.5, mask)
          const existing = lit.get(key)
          lit.set(key, {
            alpha: Math.max(existing?.alpha ?? 0, strength),
            tint: PIXEL_TINTS[(c * 7 + r * 13) % PIXEL_TINTS.length],
          })
        }
      }
    }

    function igniteAmbient() {
      if (cols === 0 || rows === 0) return
      const c = Math.floor(Math.random() * cols)
      const nx = (c + 0.5) / cols
      const waveCenter = 0.44 + 0.23 * Math.sin(nx * Math.PI * 1.85 - 0.35)
      const rCenter = Math.floor(waveCenter * rows)
      const offset = Math.floor((Math.random() - 0.5) * Math.max(4, rows * 0.28))
      const r = Math.max(0, Math.min(rows - 1, rCenter + offset))
      const mask = isInsideWaveBand(nx, (r + 0.5) / rows)
      if (mask <= 0.1) return

      const key = `${c},${r}`
      lit.set(key, {
        alpha: 0.32 + Math.random() * 0.42,
        tint: PIXEL_TINTS[(c + r) % PIXEL_TINTS.length],
      })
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
          const lineAlpha = 0.085 * mask
          ctx.strokeStyle = `rgba(255, 255, 255, ${lineAlpha.toFixed(3)})`
          ctx.lineWidth = 0.75
          ctx.strokeRect(x + 0.5, y + 0.5, cellSize - 1, cellSize - 1)
        }
      }

      if (!reducedMotion) {
        ambientTimer += dt
        if (ambientTimer > 0.16) {
          ambientTimer = 0
          igniteAmbient()
          if (Math.random() > 0.4) igniteAmbient()
        }

        // Render and fade active illuminated pixel cells
        for (const [key, cell] of lit) {
          const [cs, rs] = key.split(',')
          const x = Number(cs) * cellSize
          const y = Number(rs) * cellSize
          ctx.fillStyle = `rgba(${cell.tint}, ${(cell.alpha * 0.85).toFixed(3)})`
          ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2)

          cell.alpha -= dt * 1.15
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
      igniteCluster(e.clientX, e.clientY)
    }

    resize()
    // Seed a handful of crisp initial wave squares so it looks dynamic on first paint
    if (!reducedMotion) {
      for (let i = 0; i < 16; i++) igniteAmbient()
    }
    drawFrame(performance.now())

    const ro = new ResizeObserver(() => {
      resize()
      if (reducedMotion) drawFrame(performance.now())
    })
    ro.observe(host)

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

    host.addEventListener('pointermove', onPointerMove, { passive: true })

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
      host.removeEventListener('pointermove', onPointerMove)
    }
  }, [containerRef])

  return <canvas ref={canvasRef} className="hero-pixel-grid" aria-hidden="true" />
}
