import React, { useEffect, useRef } from 'react'

const NODES = [
  { id: 0, label: 'Platform', x: 0, y: 0, z: 0, r: 9.5, core: true },
  { id: 1, label: 'Kubernetes', x: -0.78, y: -0.34, z: 0.48, r: 6.5 },
  { id: 2, label: 'Terraform', x: 0.78, y: -0.44, z: 0.34, r: 6.5 },
  { id: 3, label: 'CI/CD', x: -0.14, y: -0.82, z: -0.28, r: 6.2 },
  { id: 4, label: 'AWS', x: 0.84, y: 0.36, z: -0.32, r: 6.2 },
  { id: 5, label: 'GCP', x: -0.76, y: 0.48, z: -0.36, r: 6.0 },
  { id: 6, label: 'Docker', x: 0.22, y: 0.78, z: 0.46, r: 6.0 },
  { id: 7, label: 'IAM', x: -0.34, y: 0.28, z: 0.84, r: 5.8 },
  { id: 8, label: 'Observability', x: 0.48, y: -0.56, z: -0.76, r: 5.8 },
]

const EDGES = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8],
  [1, 3], [1, 7], [1, 5],
  [2, 3], [2, 4], [2, 8],
  [4, 6], [4, 8],
  [5, 6], [5, 8],
  [6, 7], [7, 2],
]

const ADJACENCY = NODES.map((_, idx) =>
  EDGES.filter(([a, b]) => a === idx || b === idx).map(([a, b]) => (a === idx ? b : a))
)

const rotate3D = (p, rx, ry) => {
  const cosY = Math.cos(ry)
  const sinY = Math.sin(ry)
  const x1 = p.x * cosY - p.z * sinY
  const z1 = p.x * sinY + p.z * cosY

  const cosX = Math.cos(rx)
  const sinX = Math.sin(rx)
  const y2 = p.y * cosX - z1 * sinX
  const z2 = p.y * sinX + z1 * cosX

  return { x: x1, y: y2, z: z2 }
}

const SystemsTopology = () => {
  const frameRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const frame = frameRef.current
    const canvas = canvasRef.current
    if (!frame || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = frame.clientWidth || 420
    let height = frame.clientHeight || 420
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = frame.clientWidth || 420
      height = frame.clientHeight || 420
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    // Rotation state (base auto-orbit + pointer tilt offset)
    let autoAngleY = 0.42
    let tiltX = 0.24
    let tiltY = 0
    let targetTiltX = 0.24
    let targetTiltY = 0
    let hoveredId = -1
    let pointerActive = false
    let pointerX = -999
    let pointerY = -999
    let isVisible = true
    let rafId = null

    // Ambient signal pulses traveling along edges
    const pulses = Array.from({ length: 12 }, (_, i) => {
      const edge = EDGES[i % EDGES.length]
      const reverse = i % 2 === 1
      return {
        from: reverse ? edge[1] : edge[0],
        to: reverse ? edge[0] : edge[1],
        t: (i * 0.17) % 1,
        speed: 0.0042 + (i % 4) * 0.0011,
        burst: false,
      }
    })

    // Expanding ring ripples triggered on click
    const ripples = []

    // Precompute ring points for two subtle 3D architectural orbital rings
    const ringSteps = 64
    const makeRing = (tiltA, tiltB, radius) =>
      Array.from({ length: ringSteps + 1 }, (_, i) => {
        const theta = (i / ringSteps) * Math.PI * 2
        const base = { x: Math.cos(theta) * radius, y: 0, z: Math.sin(theta) * radius }
        return rotate3D(base, tiltA, tiltB)
      })
    const orbitalRings = [
      makeRing(0.55, 0.2, 1.06),
      makeRing(-0.62, 1.1, 0.94),
    ]

    const project = (pt, rx, ry) => {
      const r = rotate3D(pt, rx, ry)
      const scale = Math.min(width, height) * 0.34
      const focal = 3.15
      const perspective = focal / (focal - r.z)
      return {
        x: width * 0.5 + r.x * scale * perspective,
        y: height * 0.5 + r.y * scale * perspective,
        z: r.z,
        perspective,
      }
    }

    const triggerDeployRipple = (nodeId) => {
      ripples.push({ nodeId, progress: 0 })
      const neighbors = ADJACENCY[nodeId] || []
      neighbors.forEach((targetId) => {
        pulses.push({
          from: nodeId,
          to: targetId,
          t: 0,
          speed: 0.022,
          burst: true,
          cascade: true,
        })
      })
    }

    let lastProjected = []

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      // Subtle architectural blueprint dot-grid background
      const step = 28
      ctx.fillStyle = 'rgba(59, 31, 168, 0.08)'
      for (let gx = (width % step) * 0.5; gx < width; gx += step) {
        for (let gy = (height % step) * 0.5; gy < height; gy += step) {
          ctx.beginPath()
          ctx.arc(gx, gy, 1, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      if (!reducedMotion) {
        autoAngleY += 0.0024
        tiltX += (targetTiltX - tiltX) * 0.065
        tiltY += (targetTiltY - tiltY) * 0.065
      }

      const rx = tiltX
      const ry = autoAngleY + tiltY

      // Draw subtle 3D orbital rings
      orbitalRings.forEach((ring) => {
        ctx.beginPath()
        ring.forEach((pt, idx) => {
          const p = project(pt, rx, ry)
          if (idx === 0) ctx.moveTo(p.x, p.y)
          else ctx.lineTo(p.x, p.y)
        })
        ctx.strokeStyle = 'rgba(59, 31, 168, 0.11)'
        ctx.lineWidth = 1
        ctx.setLineDash([3, 5])
        ctx.stroke()
        ctx.setLineDash([])
      })

      // Project all nodes
      const projected = NODES.map((node) => ({
        ...node,
        ...project(node, rx, ry),
      }))
      lastProjected = projected

      // Update hovered node
      hoveredId = -1
      if (pointerActive) {
        let bestDist = 28
        projected.forEach((node) => {
          const dist = Math.hypot(node.x - pointerX, node.y - pointerY)
          if (dist < bestDist) {
            bestDist = dist
            hoveredId = node.id
          }
        })
      }
      frame.style.cursor = hoveredId !== -1 ? 'pointer' : 'grab'

      // Draw edges
      EDGES.forEach(([aIdx, bIdx]) => {
        const a = projected[aIdx]
        const b = projected[bIdx]
        const avgZ = (a.z + b.z) * 0.5
        const depthAlpha = Math.max(0.14, Math.min(0.45, 0.28 + avgZ * 0.18))
        const isHighlighted =
          hoveredId !== -1 && (aIdx === hoveredId || bIdx === hoveredId)

        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.strokeStyle = isHighlighted
          ? 'rgba(59, 31, 168, 0.72)'
          : `rgba(59, 31, 168, ${depthAlpha.toFixed(3)})`
        ctx.lineWidth = isHighlighted ? 1.8 : 1.1
        ctx.stroke()
      })

      // Update & draw signal pulses
      for (let i = pulses.length - 1; i >= 0; i--) {
        const pulse = pulses[i]
        if (!reducedMotion) {
          pulse.t += pulse.speed
        }

        if (pulse.t >= 1) {
          if (pulse.burst) {
            // Optional single-hop cascade for deploy ripple
            if (pulse.cascade) {
              const nextTargets = (ADJACENCY[pulse.to] || []).filter(
                (n) => n !== pulse.from
              )
              if (nextTargets.length > 0) {
                const chosen = nextTargets[Math.floor(Math.random() * nextTargets.length)]
                pulses.push({
                  from: pulse.to,
                  to: chosen,
                  t: 0,
                  speed: 0.018,
                  burst: true,
                  cascade: false,
                })
              }
            }
            pulses.splice(i, 1)
            continue
          } else {
            // Pick a connected next hop for ambient traffic
            const prev = pulse.from
            const curr = pulse.to
            const options = (ADJACENCY[curr] || []).filter((n) => n !== prev)
            const next =
              options.length > 0
                ? options[Math.floor(Math.random() * options.length)]
                : prev
            pulse.from = curr
            pulse.to = next
            pulse.t = 0
          }
        }

        const a = projected[pulse.from]
        const b = projected[pulse.to]
        const px = a.x + (b.x - a.x) * pulse.t
        const py = a.y + (b.y - a.y) * pulse.t
        const trailT = Math.max(0, pulse.t - (pulse.burst ? 0.18 : 0.12))
        const tx = a.x + (b.x - a.x) * trailT
        const ty = a.y + (b.y - a.y) * trailT

        const grad = ctx.createLinearGradient(tx, ty, px, py)
        grad.addColorStop(0, 'rgba(59, 31, 168, 0)')
        grad.addColorStop(1, pulse.burst ? 'rgba(59, 31, 168, 0.95)' : 'rgba(59, 31, 168, 0.72)')

        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(px, py)
        ctx.strokeStyle = grad
        ctx.lineWidth = pulse.burst ? 2.6 : 1.8
        ctx.stroke()

        ctx.beginPath()
        ctx.arc(px, py, pulse.burst ? 3.2 : 2.2, 0, Math.PI * 2)
        ctx.fillStyle = '#3B1FA8'
        ctx.fill()
      }

      // Update & draw expanding click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i]
        rip.progress += 0.024
        if (rip.progress >= 1) {
          ripples.splice(i, 1)
          continue
        }
        const n = projected[rip.nodeId]
        const radius = 10 + rip.progress * 52
        const alpha = (1 - rip.progress) * 0.55
        ctx.beginPath()
        ctx.arc(n.x, n.y, radius, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(59, 31, 168, ${alpha.toFixed(3)})`
        ctx.lineWidth = 1.6
        ctx.stroke()
      }

      // Depth-sort nodes (back to front)
      const sorted = [...projected].sort((a, b) => a.z - b.z)

      sorted.forEach((node) => {
        const radius = node.r * node.perspective
        const isHovered = node.id === hoveredId
        const isNeighbor =
          hoveredId !== -1 && (ADJACENCY[hoveredId] || []).includes(node.id)
        const depthFade = Math.max(0.45, Math.min(1, 0.76 + node.z * 0.3))

        // Outer halo for core or hovered node
        if (node.core || isHovered) {
          ctx.beginPath()
          ctx.arc(node.x, node.y, radius + (isHovered ? 8 : 6), 0, Math.PI * 2)
          ctx.fillStyle = isHovered
            ? 'rgba(59, 31, 168, 0.16)'
            : 'rgba(59, 31, 168, 0.09)'
          ctx.fill()
        }

        // Node body
        ctx.beginPath()
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2)
        ctx.fillStyle = node.core || isHovered ? '#3B1FA8' : '#FFFFFF'
        ctx.fill()
        ctx.lineWidth = isHovered || isNeighbor ? 2.2 : 1.7
        ctx.strokeStyle =
          node.core || isHovered || isNeighbor
            ? '#3B1FA8'
            : `rgba(22, 24, 36, ${(depthFade * 0.78).toFixed(3)})`
        ctx.stroke()

        // Inner precision dot
        ctx.beginPath()
        ctx.arc(node.x, node.y, Math.max(2, radius * 0.34), 0, Math.PI * 2)
        ctx.fillStyle =
          node.core || isHovered
            ? '#FFFFFF'
            : `rgba(59, 31, 168, ${depthFade.toFixed(3)})`
        ctx.fill()

        // Crisp label (avoid overlap by placing core label below node and fading far-back labels)
        const showLabel = node.core || isHovered || isNeighbor || node.z > -0.42
        if (showLabel) {
          const labelAlpha = isHovered || isNeighbor || node.core ? 1 : Math.max(0.45, depthFade * 0.9)
          ctx.font = `${isHovered || node.core ? '600' : '500'} ${
            node.core ? 12 : 11
          }px "IBM Plex Sans", sans-serif`
          ctx.textBaseline = 'middle'

          let lx = node.x
          let ly = node.y
          if (node.core) {
            ctx.textAlign = 'center'
            ly = node.y + radius + 14
          } else {
            const onRight = node.x > width * 0.65
            ctx.textAlign = onRight ? 'right' : 'left'
            lx = node.x + (onRight ? -(radius + 8) : radius + 8)
          }

          // Subtle surface halo keeps labels legible over edges
          ctx.lineWidth = 3.5
          ctx.strokeStyle = 'rgba(238, 240, 249, 0.92)'
          ctx.strokeText(node.label, lx, ly)

          ctx.fillStyle =
            isHovered || node.core
              ? '#3B1FA8'
              : `rgba(22, 24, 36, ${labelAlpha.toFixed(3)})`
          ctx.fillText(node.label, lx, ly)
        }
      })
    }

    const tick = () => {
      if (!isVisible) {
        rafId = null
        return
      }
      draw()
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const onPointerMove = (event) => {
      const rect = frame.getBoundingClientRect()
      pointerX = event.clientX - rect.left
      pointerY = event.clientY - rect.top
      pointerActive = true
      const nx = (pointerX / rect.width - 0.5) * 2
      const ny = (pointerY / rect.height - 0.5) * 2
      targetTiltY = nx * 0.65
      targetTiltX = 0.24 - ny * 0.45
    }

    const onPointerLeave = () => {
      pointerActive = false
      hoveredId = -1
      targetTiltX = 0.24
      targetTiltY = 0
    }

    const onClick = (event) => {
      const rect = frame.getBoundingClientRect()
      const cx = event.clientX - rect.left
      const cy = event.clientY - rect.top
      let closestId = 0
      let minDist = Infinity
      lastProjected.forEach((node) => {
        const d = Math.hypot(node.x - cx, node.y - cy)
        if (d < minDist) {
          minDist = d
          closestId = node.id
        }
      })
      triggerDeployRipple(closestId)
      if (reducedMotion) draw()
    }

    frame.addEventListener('pointermove', onPointerMove)
    frame.addEventListener('pointerleave', onPointerLeave)
    frame.addEventListener('click', onClick)

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
    if (resizeObserver) resizeObserver.observe(frame)

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true
              if (isVisible && !rafId) {
                tick()
              }
            },
            { threshold: 0.05 }
          )
        : null
    if (intersectionObserver) intersectionObserver.observe(frame)

    tick()

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      frame.removeEventListener('pointermove', onPointerMove)
      frame.removeEventListener('pointerleave', onPointerLeave)
      frame.removeEventListener('click', onClick)
      if (resizeObserver) resizeObserver.disconnect()
      if (intersectionObserver) intersectionObserver.disconnect()
    }
  }, [])

  return (
    <div
      ref={frameRef}
      className="hero-canvas-frame"
      role="img"
      aria-label="Interactive 3D systems topology showing connected platform engineering services. Move pointer to tilt and click a node to send a deployment pulse."
    >
      <canvas ref={canvasRef} />
      <span className="hero-canvas-hint" aria-hidden="true">
        Click any node to pulse
      </span>
    </div>
  )
}

export default SystemsTopology
