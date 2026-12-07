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
  { id: 9, label: 'Azure', x: 0.02, y: -0.68, z: 0.66, r: 6.0 },
]

const EDGES = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [0, 9],
  [1, 3], [1, 7], [1, 5], [1, 9],
  [2, 3], [2, 4], [2, 8], [2, 9],
  [3, 9],
  [4, 6], [4, 8],
  [5, 6], [5, 8],
  [6, 7], [7, 2],
]

const ADJACENCY = NODES.map((_, idx) =>
  EDGES.filter(([a, b]) => a === idx || b === idx).map(([a, b]) => (a === idx ? b : a))
)

const MAX_PITCH = 1.25
const DRAG_SENSITIVITY = 0.0082
const CLICK_TOLERANCE = 7
const TOUCH_LOCK_THRESHOLD = 8
const AUTO_ORBIT_DELAY_MS = 2400

const clamp = (val, min, max) => Math.max(min, Math.min(max, val))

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

    // Core 3D orientation + inertia + subtle mouse hover parallax
    let rotY = 0.42
    let rotX = 0.24
    let velY = 0
    let velX = 0
    let hoverOffsetX = 0
    let hoverOffsetY = 0
    let targetHoverX = 0
    let targetHoverY = 0
    let lastInteractionTime = -Infinity

    // Pointer / drag state
    let activePointerId = null
    let activePointerType = null
    let startX = 0
    let startY = 0
    let lastX = 0
    let lastY = 0
    let didDrag = false
    // For touch: 'undecided' | 'drag' | 'scroll' so vertical page scrolling is never hijacked
    let touchMode = 'undecided'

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

    const findClosestNode = (x, y) => {
      let closestId = 0
      let minDist = Infinity
      lastProjected.forEach((node) => {
        const d = Math.hypot(node.x - x, node.y - y)
        if (d < minDist) {
          minDist = d
          closestId = node.id
        }
      })
      return closestId
    }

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

      const isActivelyDragging =
        activePointerId !== null &&
        (activePointerType !== 'touch' || touchMode === 'drag')

      if (!reducedMotion) {
        if (!isActivelyDragging) {
          // Apply smooth rotational inertia after drag release
          rotY += velY
          rotX = clamp(rotX + velX, -MAX_PITCH, MAX_PITCH)
          velY *= 0.93
          velX *= 0.93
          if (Math.abs(velY) < 0.0001) velY = 0
          if (Math.abs(velX) < 0.0001) velX = 0

          // Gently resume slow auto-orbit after idle delay
          const idleMs = performance.now() - lastInteractionTime
          if (idleMs > AUTO_ORBIT_DELAY_MS) {
            const ramp = Math.min(1, (idleMs - AUTO_ORBIT_DELAY_MS) / 1400)
            rotY += 0.0022 * ramp
          }
        }

        hoverOffsetX += (targetHoverX - hoverOffsetX) * 0.07
        hoverOffsetY += (targetHoverY - hoverOffsetY) * 0.07
      }

      const rx = clamp(rotX + hoverOffsetX, -MAX_PITCH, MAX_PITCH)
      const ry = rotY + hoverOffsetY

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

      // Update hovered node (prefer front-most node when hovering)
      hoveredId = -1
      if (pointerActive && !didDrag) {
        let bestScore = Infinity
        projected.forEach((node) => {
          const dist = Math.hypot(node.x - pointerX, node.y - pointerY)
          if (dist < 28) {
            const score = dist - node.z * 6
            if (score < bestScore) {
              bestScore = score
              hoveredId = node.id
            }
          }
        })
      }

      if (isActivelyDragging && didDrag) {
        frame.style.cursor = 'grabbing'
      } else if (hoveredId !== -1) {
        frame.style.cursor = 'pointer'
      } else {
        frame.style.cursor = 'grab'
      }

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
        const depthFade = Math.max(0.42, Math.min(1, 0.74 + node.z * 0.32))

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

        // Smooth depth-faded label so back nodes glide in legibly as you rotate them forward
        const zVisibility = clamp((node.z + 0.48) / 0.55, 0, 1)
        const labelAlpha =
          isHovered || isNeighbor || node.core ? 1 : zVisibility * Math.max(0.5, depthFade * 0.92)

        if (labelAlpha > 0.08) {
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

          ctx.lineWidth = 3.5
          ctx.strokeStyle = `rgba(238, 240, 249, ${(labelAlpha * 0.92).toFixed(3)})`
          ctx.strokeText(node.label, lx, ly)

          ctx.fillStyle =
            isHovered || node.core
              ? `rgba(59, 31, 168, ${labelAlpha.toFixed(3)})`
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

    const resetPointerState = () => {
      activePointerId = null
      activePointerType = null
      didDrag = false
      touchMode = 'undecided'
    }

    const onPointerDown = (event) => {
      // Only handle primary button for mouse
      if (event.pointerType === 'mouse' && event.button !== 0) return

      const rect = frame.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      activePointerId = event.pointerId
      activePointerType = event.pointerType
      startX = x
      startY = y
      lastX = x
      lastY = y
      didDrag = false
      touchMode = 'undecided'
      velX = 0
      velY = 0
      pointerX = x
      pointerY = y
      pointerActive = event.pointerType !== 'touch'

      // Capture immediately for mouse/pen so dragging outside the frame keeps rotating.
      // For touch, NEVER capture on pointerdown so native vertical page scrolling works smoothly.
      if (event.pointerType !== 'touch' && frame.setPointerCapture) {
        try {
          frame.setPointerCapture(event.pointerId)
        } catch (_) {
          // Ignore if capture is not supported
        }
      }
    }

    const onPointerMove = (event) => {
      const rect = frame.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      // Passive mouse hover parallax & node highlighting
      if (activePointerId === null) {
        if (event.pointerType !== 'touch') {
          pointerX = x
          pointerY = y
          pointerActive = true
          const nx = (x / rect.width - 0.5) * 2
          const ny = (y / rect.height - 0.5) * 2
          targetHoverY = -nx * 0.14
          targetHoverX = -ny * 0.1
        }
        return
      }

      if (event.pointerId !== activePointerId) return

      const totalDx = x - startX
      const totalDy = y - startY
      const dx = x - lastX
      const dy = y - lastY
      lastX = x
      lastY = y

      if (activePointerType === 'touch') {
        if (touchMode === 'scroll') return

        if (touchMode === 'undecided') {
          const moved = Math.hypot(totalDx, totalDy)
          if (moved < TOUCH_LOCK_THRESHOLD) return

          // Lock into horizontal 3D rotation only on clear horizontal swipe;
          // vertical gestures remain completely untouched for native page scroll.
          if (Math.abs(totalDx) > Math.abs(totalDy) * 1.2) {
            touchMode = 'drag'
            didDrag = true
            lastInteractionTime = performance.now()
          } else {
            touchMode = 'scroll'
            return
          }
        }

        // Rotate horizontally (and subtle pitch) while keeping vertical scroll unblocked
        const deltaY = -dx * DRAG_SENSITIVITY * 1.15
        const deltaX = -dy * DRAG_SENSITIVITY * 0.35
        rotY += deltaY
        rotX = clamp(rotX + deltaX, -MAX_PITCH, MAX_PITCH)
        velY = deltaY * 0.85
        velX = deltaX * 0.5
        lastInteractionTime = performance.now()
        if (reducedMotion) draw()
        return
      }

      // Mouse / pen full 2-axis trackball rotation
      if (!didDrag && Math.hypot(totalDx, totalDy) >= CLICK_TOLERANCE) {
        didDrag = true
        hoveredId = -1
      }

      if (didDrag) {
        const deltaY = -dx * DRAG_SENSITIVITY
        const deltaX = -dy * DRAG_SENSITIVITY
        rotY += deltaY
        rotX = clamp(rotX + deltaX, -MAX_PITCH, MAX_PITCH)
        velY = deltaY * 0.85
        velX = deltaX * 0.85
        lastInteractionTime = performance.now()
        if (reducedMotion) draw()
      }
    }

    const onPointerUp = (event) => {
      if (event.pointerId !== activePointerId) return

      const rect = frame.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      const wasClick =
        !didDrag && (activePointerType !== 'touch' || touchMode === 'undecided')

      if (activePointerType !== 'touch' && frame.hasPointerCapture?.(event.pointerId)) {
        try {
          frame.releasePointerCapture(event.pointerId)
        } catch (_) {
          // Ignore
        }
      }

      if (wasClick) {
        const closestId = findClosestNode(x, y)
        triggerDeployRipple(closestId)
        if (reducedMotion) draw()
      } else if (didDrag) {
        lastInteractionTime = performance.now()
      }

      resetPointerState()
    }

    const onPointerCancel = (event) => {
      if (event.pointerId !== activePointerId) return
      // Browser claimed the touch gesture for native vertical scrolling
      velX = 0
      velY = 0
      resetPointerState()
    }

    const onPointerLeave = () => {
      if (activePointerId !== null) return
      pointerActive = false
      hoveredId = -1
      targetHoverX = 0
      targetHoverY = 0
    }

    const onKeyDown = (event) => {
      const stepAngle = 0.24
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        rotY += stepAngle
        lastInteractionTime = performance.now()
        if (reducedMotion) draw()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        rotY -= stepAngle
        lastInteractionTime = performance.now()
        if (reducedMotion) draw()
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        rotX = clamp(rotX + stepAngle * 0.8, -MAX_PITCH, MAX_PITCH)
        lastInteractionTime = performance.now()
        if (reducedMotion) draw()
      } else if (event.key === 'ArrowDown') {
        event.preventDefault()
        rotX = clamp(rotX - stepAngle * 0.8, -MAX_PITCH, MAX_PITCH)
        lastInteractionTime = performance.now()
        if (reducedMotion) draw()
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        triggerDeployRipple(0)
        if (reducedMotion) draw()
      }
    }

    frame.addEventListener('pointerdown', onPointerDown)
    frame.addEventListener('pointermove', onPointerMove)
    frame.addEventListener('pointerup', onPointerUp)
    frame.addEventListener('pointercancel', onPointerCancel)
    frame.addEventListener('pointerleave', onPointerLeave)
    frame.addEventListener('keydown', onKeyDown)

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
      frame.removeEventListener('pointerdown', onPointerDown)
      frame.removeEventListener('pointermove', onPointerMove)
      frame.removeEventListener('pointerup', onPointerUp)
      frame.removeEventListener('pointercancel', onPointerCancel)
      frame.removeEventListener('pointerleave', onPointerLeave)
      frame.removeEventListener('keydown', onKeyDown)
      if (resizeObserver) resizeObserver.disconnect()
      if (intersectionObserver) intersectionObserver.disconnect()
    }
  }, [])

  return (
    <div
      ref={frameRef}
      className="hero-canvas-frame"
      role="application"
      tabIndex={0}
      aria-label="Interactive 3D systems topology. Drag or use arrow keys to rotate and view back nodes; click or press Enter to pulse a node."
    >
      <canvas ref={canvasRef} />
      <span className="hero-canvas-hint" aria-hidden="true">
        Drag to rotate, click to pulse
      </span>
    </div>
  )
}

export default SystemsTopology
