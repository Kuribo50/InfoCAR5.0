"use client"

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { NodeViewProps } from "@tiptap/react"
import { NodeViewWrapper } from "@tiptap/react"
import {
  RiDragMove2Fill,
  RiAlignLeft,
  RiAlignCenter,
  RiAlignRight,
  RiRefreshLine,
} from "react-icons/ri"

type Align = "left" | "center" | "right"

function toYouTubeEmbed(idOrUrl: string, nocookie = true): string | null {
  const id = /^[A-Za-z0-9_-]{6,}$/.test(idOrUrl)
    ? idOrUrl
    : (() => {
        try {
          const u = new URL(idOrUrl)
          if (u.hostname.includes("youtube.com")) return u.searchParams.get("v")
          if (u.hostname === "youtu.be") return u.pathname.replace(/^\//, "")
        } catch {}
        return null
      })()
  if (!id) return null
  const host = nocookie ? "https://www.youtube-nocookie.com" : "https://www.youtube.com"
  return `${host}/embed/${id}?modestbranding=1&rel=0`
}

function toVimeoEmbed(idOrUrl: string): string | null {
  const id = /^\d+$/.test(idOrUrl)
    ? idOrUrl
    : (() => {
        try {
          const u = new URL(idOrUrl)
          if (u.hostname.includes("vimeo.com")) {
            const parts = u.pathname.replace(/^\//, "").split("/")
            if (/^\d+$/.test(parts[0] || "")) return parts[0]
          }
        } catch {}
        return null
      })()
  return id ? `https://player.vimeo.com/video/${id}` : null
}

export default function VideoNodeView({ node, updateAttributes, selected }: NodeViewProps) {
  const attrs = node.attrs as {
    src: string
    controls?: boolean
    autoplay?: boolean
    loop?: boolean
    width?: number
    align?: Align
    poster?: string
    aspectRatio?: number | null
    nocookie?: boolean
    muted?: boolean
    playsinline?: boolean
    dx?: number
    dy?: number
  }

  const width = attrs.width ?? 100
  const align = (attrs.align as Align) ?? "center"
  const [isActive, setIsActive] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [widthInput, setWidthInput] = useState<string>(String(attrs.width ?? 100))

  const isEmbed = useMemo(
    () => !!(toYouTubeEmbed(attrs.src, attrs.nocookie !== false) || toVimeoEmbed(attrs.src)),
    [attrs.src, attrs.nocookie]
  )
  const embedSrc = useMemo(
    () => toYouTubeEmbed(attrs.src, attrs.nocookie !== false) || toVimeoEmbed(attrs.src) || undefined,
    [attrs.src, attrs.nocookie]
  )

  // Lazy-load
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) { setIsActive(true); io.disconnect(); break }
      },
      { rootMargin: "200px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Resize con porcentaje + rAF
  useEffect(() => {
    const wrapper = containerRef.current
    if (!wrapper) return

    let startX = 0
    let startWidthPct = width
    let raf = 0
    let dragging = false

    const apply = (pct: number) => updateAttributes({ width: pct })

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return
      const parent = wrapper.parentElement as HTMLElement
      const parentPx = parent?.getBoundingClientRect().width || 1
      const deltaX = e.clientX - startX
      const curWidthPx = (startWidthPct / 100) * parentPx
      let nextPx = curWidthPx + deltaX
      nextPx = Math.max(parentPx * 0.2, Math.min(parentPx, nextPx))
      const nextPct = Math.round((nextPx / parentPx) * 100)
      if (!raf) raf = requestAnimationFrame(() => { apply(nextPct); raf = 0 })
    }

    const onPointerUp = () => {
      dragging = false
      setIsResizing(false)
      window.removeEventListener("pointermove", onPointerMove, { capture: true })
      window.removeEventListener("pointerup", onPointerUp, { capture: true })
    }

    const onPointerDown = (ev: PointerEvent) => {
      ev.preventDefault()
      startX = ev.clientX
      startWidthPct = width
      dragging = true
      setIsResizing(true)
      window.addEventListener("pointermove", onPointerMove, { passive: true, capture: true })
      window.addEventListener("pointerup", onPointerUp, { passive: true, capture: true })
    }

    const handle = wrapper.querySelector<HTMLDivElement>(".video-resizer")
    handle?.addEventListener("pointerdown", onPointerDown, { passive: false })

    return () => {
      handle?.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("pointermove", onPointerMove, { capture: true })
      window.removeEventListener("pointerup", onPointerUp, { capture: true })
      if (raf) cancelAnimationFrame(raf)
    }
  }, [width, updateAttributes])

  // Sincroniza el input cuando cambia el ancho externamente
  useEffect(() => {
    setWidthInput(String(width))
  }, [width])

  // Drag con transform (no afecta el layout)
  const dragState = useRef<{ startX: number; startY: number; baseDx: number; baseDy: number } | null>(null)
  const onDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      baseDx: Number(attrs.dx || 0),
      baseDy: Number(attrs.dy || 0),
    }
    const onMove = (ev: MouseEvent) => {
      if (!dragState.current) return
      const dx = Math.round(dragState.current.baseDx + (ev.clientX - dragState.current.startX))
      const dy = Math.round(dragState.current.baseDy + (ev.clientY - dragState.current.startY))
      updateAttributes({ dx, dy })
    }
    const onUp = () => {
      window.removeEventListener("mousemove", onMove, { capture: true })
      window.removeEventListener("mouseup", onUp, { capture: true })
      dragState.current = null
    }
    window.addEventListener("mousemove", onMove, { passive: true, capture: true })
    window.addEventListener("mouseup", onUp, { passive: true, capture: true })
  }, [attrs.dx, attrs.dy, updateAttributes])

  const applyAlign = useCallback((a: Align) => updateAttributes({ align: a }), [updateAttributes])
  const clampWidth = useCallback((pct: number) => Math.max(10, Math.min(100, Math.round(pct))), [])
  const quickWidth = useCallback((pct: number) => updateAttributes({ width: clampWidth(pct) }), [updateAttributes, clampWidth])
  const resetPosition = useCallback(() => updateAttributes({ dx: 0, dy: 0 }), [updateAttributes])
  const restoreDefaults = useCallback(() => updateAttributes({ width: 100, align: "center", dx: 0, dy: 0 }), [updateAttributes])

  const wrapperStyle: React.CSSProperties = {
    display: "block",
    width: `${width}%`,
    marginLeft: align === "center" || align === "right" ? "auto" : undefined,
    marginRight: align === "center" ? "auto" : align === "right" ? undefined : undefined,
    transform: `translate3d(${Number(attrs.dx || 0)}px, ${Number(attrs.dy || 0)}px, 0)`,
    position: "relative",
    zIndex: dragState.current ? 1000 : 1,
    transition: dragState.current ? "none" : "transform 0.2s ease",
  }

  const paddingTop = `${100 / (attrs.aspectRatio || 16 / 9)}%`

  return (
    <NodeViewWrapper
      as="div"
      className={`video-node-react ${selected ? "is-selected" : ""}`}
      style={wrapperStyle}
      ref={containerRef}
      data-drag-handle
      data-dragging={Boolean(dragState.current)}
      data-resizing={isResizing}
      role="group"
      aria-roledescription="video node"
    >
      {/* Toolbar superior */}
      <div className="video-toolbar" contentEditable={false}>
        <button className="video-btn ghost" onMouseDown={onDragStart} title="Mover" aria-label="Mover" type="button">
          <RiDragMove2Fill />
        </button>
        <span className="video-sep" />
        <button className="video-btn" onClick={() => applyAlign("left")} title="Izquierda" aria-label="Alinear izquierda" type="button" aria-pressed={align === "left"}>
          <RiAlignLeft />
        </button>
        <button className="video-btn" onClick={() => applyAlign("center")} title="Centrar" aria-label="Centrar" type="button" aria-pressed={align === "center"}>
          <RiAlignCenter />
        </button>
        <button className="video-btn" onClick={() => applyAlign("right")} title="Derecha" aria-label="Alinear derecha" type="button" aria-pressed={align === "right"}>
          <RiAlignRight />
        </button>
        <span className="video-sep" />
        <button className="video-btn sm" onClick={() => quickWidth(50)} title="50%" aria-label="Ancho 50%" type="button">50%</button>
        <button className="video-btn sm" onClick={() => quickWidth(75)} title="75%" aria-label="Ancho 75%" type="button">75%</button>
        <button className="video-btn sm" onClick={() => quickWidth(100)} title="100%" aria-label="Ancho 100%" type="button">100%</button>
        <div className="video-width-input-wrapper" style={{ marginLeft: 6 }}>
          <input
            type="text"
            value={widthInput}
            onChange={(e) => {
              const v = e.target.value.replace(/[^0-9]/g, "")
              setWidthInput(v)
            }}
            onBlur={() => {
              const num = parseInt(widthInput, 10)
              if (!Number.isNaN(num)) updateAttributes({ width: clampWidth(num) })
              else setWidthInput(String(width))
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const num = parseInt(widthInput, 10)
                if (!Number.isNaN(num)) updateAttributes({ width: clampWidth(num) })
                ;(e.target as HTMLInputElement).blur()
              }
            }}
            className="video-width-input"
            title="Ancho en porcentaje (10-100)"
            aria-label="Ancho en porcentaje"
          />
          <span className="video-width-percent">%</span>
        </div>
        <span className="video-sep" />
        <button className="video-btn" onClick={resetPosition} title="Reset posición" aria-label="Reset posición" type="button">
          <RiRefreshLine />
        </button>
        <button className="video-btn" onClick={restoreDefaults} title="Restaurar (100% centro)" aria-label="Restaurar" type="button" style={{ marginLeft: 4 }}>
          <RiRefreshLine />
        </button>
      </div>

      {/* Controles hover (±10% + input %) */}
      <div className="video-hover-controls" contentEditable={false}>
        <button
          className="video-btn sm"
          onClick={() => updateAttributes({ width: clampWidth(width - 10) })}
          title="-10%" aria-label="Reducir ancho" type="button"
        >−</button>
        <div className="video-width-input-wrapper">
          <input
            type="text"
            value={widthInput}
            onChange={(e) => {
              const v = e.target.value.replace(/[^0-9]/g, "")
              setWidthInput(v)
            }}
            onBlur={() => {
              const num = parseInt(widthInput, 10)
              if (!Number.isNaN(num)) updateAttributes({ width: clampWidth(num) })
              else setWidthInput(String(width))
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const num = parseInt(widthInput, 10)
                if (!Number.isNaN(num)) updateAttributes({ width: clampWidth(num) })
                ;(e.target as HTMLInputElement).blur()
              }
            }}
            className="video-width-input"
            title="Ancho en porcentaje (10-100)"
            aria-label="Ancho en porcentaje"
          />
          <span className="video-width-percent">%</span>
        </div>
        <button
          className="video-btn sm"
          onClick={() => updateAttributes({ width: clampWidth(width + 10) })}
          title="+10%" aria-label="Aumentar ancho" type="button"
        >+</button>

        <span className="video-sep" />
        <button
          className="video-btn"
          onClick={() => applyAlign("left")}
          title="Alinear izquierda"
          aria-label="Alinear izquierda"
          aria-pressed={align === "left"}
          type="button"
        >
          <RiAlignLeft />
        </button>
        <button
          className="video-btn"
          onClick={() => applyAlign("center")}
          title="Centrar"
          aria-label="Centrar"
          aria-pressed={align === "center"}
          type="button"
        >
          <RiAlignCenter />
        </button>
        <button
          className="video-btn"
          onClick={() => applyAlign("right")}
          title="Alinear derecha"
          aria-label="Alinear derecha"
          aria-pressed={align === "right"}
          type="button"
        >
          <RiAlignRight />
        </button>

        <span className="video-sep" />
        <button
          className="video-btn"
          onClick={restoreDefaults}
          title="Restaurar (100% centro)"
          aria-label="Restaurar"
          type="button"
        >
          <RiRefreshLine />
        </button>
      </div>

      {/* Media */}
      {isActive ? (
        isEmbed ? (
          <div className="video-embed" style={{ paddingTop }}>
            <iframe
              className="video-embed-iframe"
              src={embedSrc}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              title="Video embed"
              sandbox="allow-scripts allow-same-origin allow-presentation"
            />
          </div>
        ) : (
          <div className="video-file-wrapper" style={{ paddingTop }}>
            <video
              className="video-file"
              src={attrs.src}
              controls={attrs.controls !== false}
              autoPlay={!!attrs.autoplay}
              loop={!!attrs.loop}
              muted={!!attrs.autoplay || attrs.muted}
              playsInline
              preload="metadata"
              poster={attrs.poster || undefined}
              aria-label="Video"
            />
          </div>
        )
      ) : (
        <div className="video-skeleton" style={{ height: 0, paddingTop }}>
          <div className="label" aria-live="polite">Cargando video…</div>
        </div>
      )}

      {/* Asa de redimensionado suave */}
      <div className="video-resizer" />
    </NodeViewWrapper>
  )
}
