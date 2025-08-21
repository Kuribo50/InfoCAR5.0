"use client"

import * as React from "react"
import { NodeViewWrapper, type NodeViewProps, ReactNodeViewRenderer } from "@tiptap/react"
import Image from "@tiptap/extension-image"
import type { Node as ProseMirrorNode } from "@tiptap/pm/model"

/** ─────────────────────────────────────────────────────────
 *  Configuración
 *  ───────────────────────────────────────────────────────── */
type Mode = "wrap-left" | "center" | "wrap-right" | "full"
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b)

function Btn(props: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  const { active, style, children, ...rest } = props
  return (
    <button
      type="button"
      {...rest}
      style={{
        height: 28,
        minWidth: 30,
        padding: "0 10px",
        borderRadius: 8,
        border: "1px solid #e5e7eb",
        background: active ? "#2563eb" : "#fff",
        color: active ? "#fff" : "#111827",
        fontSize: 12,
        lineHeight: 1,
        cursor: "pointer",
        boxShadow: active ? "0 1px 0 rgba(0,0,0,.05) inset" : "none",
        transition: "background .15s ease, border-color .15s ease, color .15s ease",
        ...style,
      }}
    >
      {children}
    </button>
  )
}

/** ─────────────────────────────────────────────────────────
 *  NodeView (UI)
 *  ───────────────────────────────────────────────────────── */
function SimpleImageWordNodeView({ node, selected, updateAttributes, deleteNode }: NodeViewProps) {
  const imgRef = React.useRef<HTMLImageElement>(null)
  const [ratio, setRatio] = React.useState(1)

  const mode: Mode = (node.attrs.mode as Mode) || "center"
  const width = Number(node.attrs.width ?? 320)
  const height = Number(node.attrs.height ?? 200)
  const margin = Number(node.attrs.margin ?? 12)

  // Calcular proporción al cargar
  const onLoad = React.useCallback(() => {
    const el = imgRef.current
    if (!el) return
    const r = (el.naturalWidth || 1) / (el.naturalHeight || 1)
    setRatio(r)
    if (!node.attrs.height) updateAttributes({ height: Math.round(width / r) })
  }, [node.attrs.height, updateAttributes, width])

  /** Redimensión con handle (mantiene ratio) */
  const startRef = React.useRef<{ x: number; w: number } | null>(null)
  const onResizeDown = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    startRef.current = { x: e.clientX, w: width }
    const onMove = (ev: MouseEvent) => {
      const s = startRef.current
      if (!s) return
      const dx = ev.clientX - s.x
      const newW = clamp(s.w + dx, 80, 2400)
      updateAttributes({ width: Math.round(newW), height: Math.round(newW / (ratio || 1)) })
    }
    const onUp = () => {
      startRef.current = null
      window.removeEventListener("mousemove", onMove)
      window.removeEventListener("mouseup", onUp)
    }
    window.addEventListener("mousemove", onMove, { passive: true })
    window.addEventListener("mouseup", onUp, { passive: true })
  }

  /** Estilos estilo Word (sencillos y predecibles) */
  const wrapperStyle: React.CSSProperties = (() => {
    if (mode === "wrap-left")
      return {
        float: "left",
        marginRight: `${margin}px`,
        marginBottom: `${Math.max(6, margin / 2)}px`,
        display: "block",
        maxWidth: "100%",
      }
    if (mode === "wrap-right")
      return {
        float: "right",
        marginLeft: `${margin}px`,
        marginBottom: `${Math.max(6, margin / 2)}px`,
        display: "block",
        maxWidth: "100%",
      }
    if (mode === "full")
      return {
        float: "none",
        display: "block",
        width: "100%",
        margin: "8px 0",
        clear: "both",
        maxWidth: "100%",
      }
    // center (sin ajuste)
    return {
      float: "none",
      display: "block",
      marginLeft: "auto",
      marginRight: "auto",
      marginTop: 8,
      marginBottom: 8,
      clear: "both",
      maxWidth: "100%",
    }
  })()

  /** Toolbar */
  const Toolbar = (
    <div
      contentEditable={false}
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        position: "absolute",
        top: -36,
        left: 0,
        display: "flex",
        gap: 6,
        background: "rgba(255,255,255,.95)",
        border: "1px solid #e5e7eb",
        borderRadius: 10,
        padding: 6,
        boxShadow: "0 8px 18px rgba(0,0,0,.09)",
        zIndex: 5,
        backdropFilter: "blur(4px)",
      }}
    >
      <Btn active={mode === "wrap-left"} onClick={() => updateAttributes({ mode: "wrap-left" })}>
        Izquierda (ajuste)
      </Btn>
      <Btn active={mode === "center"} onClick={() => updateAttributes({ mode: "center" })}>
        Centro
      </Btn>
      <Btn active={mode === "wrap-right"} onClick={() => updateAttributes({ mode: "wrap-right" })}>
        Derecha (ajuste)
      </Btn>
      <Btn active={mode === "full"} onClick={() => updateAttributes({ mode: "full" })}>
        Completo
      </Btn>

      <span style={{ width: 1, height: 20, background: "#e5e7eb", margin: "0 4px" }} />

      <Btn
        title="Reducir ancho"
        onClick={() => {
          const w = clamp(width - 40, 80, 2400)
          updateAttributes({ width: w, height: Math.round(w / (ratio || 1)) })
        }}
      >
        −
      </Btn>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          border: "1px solid #e5e7eb",
          borderRadius: 6,
          padding: "0 8px",
          fontSize: 12,
          height: 28,
          minWidth: 64,
          justifyContent: "center",
          color: "#111827",
        }}
      >
        {mode === "full" ? "100%" : `${width}px`}
      </div>
      <Btn
        title="Ampliar ancho"
        onClick={() => {
          const w = clamp(width + 40, 80, 2400)
          updateAttributes({ width: w, height: Math.round(w / (ratio || 1)) })
        }}
      >
        +
      </Btn>

      <span style={{ width: 1, height: 20, background: "#e5e7eb", margin: "0 4px" }} />

      <Btn title="Eliminar" onClick={() => deleteNode?.()}>🗑</Btn>
    </div>
  )

  return (
    <NodeViewWrapper
      as="figure"
      className="image-word-node"
      style={{ position: "relative", ...wrapperStyle }}
    >
      {selected && Toolbar}

      {/* Imagen */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={node.attrs.src || "/placeholder.svg"}
        alt={node.attrs.alt || ""}
        draggable={false}
        onLoad={onLoad}
        onError={(e) => {
          const el = e.currentTarget as HTMLImageElement
          el.src = "/placeholder.svg"
          el.alt = "Error al cargar la imagen"
        }}
        style={{
          display: "block",
          width: mode === "full" ? "100%" : `${width}px`,
          height: mode === "full" || mode === "center" ? "auto" : `${height}px`,
          maxWidth: "100%",
          objectFit: mode === "center" ? "contain" : "cover",
          borderRadius: `${Number(node.attrs.borderRadius ?? 8)}px`,
          boxShadow: selected ? "0 0 0 2px rgba(59,130,246,.35)" : "none",
        }}
      />

      {/* Handle para redimensionar (no se muestra en "full") */}
      {selected && mode !== "full" && (
        <div
          onMouseDown={onResizeDown}
          style={{
            position: "absolute",
            right: -7,
            bottom: -7,
            width: 14,
            height: 14,
            background: "rgba(37,99,235,.95)",
            borderRadius: 4,
            cursor: "nwse-resize",
            boxShadow: "0 0 0 2px #fff",
          }}
        />
      )}
    </NodeViewWrapper>
  )
}

/** ─────────────────────────────────────────────────────────
 *  Extensión TipTap (parser/render y atributos)
 *  ───────────────────────────────────────────────────────── */
export const DraggableImage = Image.extend({
  name: "draggableImage",
  group: "block",
  inline: false,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      src: { default: null },
      alt: { default: "" },
      title: { default: null },
      width: { default: 320 },
      height: { default: 200 },
      mode: { default: "center" as Mode }, // "wrap-left" | "center" | "wrap-right" | "full"
      margin: { default: 12 },
      borderRadius: { default: 8 },
    }
  },

  parseHTML() {
    return [{ tag: "img" }]
  },

  renderHTML(
    { HTMLAttributes, node }: { HTMLAttributes: Record<string, unknown>; node: ProseMirrorNode }
  ) {
    const mode: Mode = (node.attrs.mode as Mode) || "center"
    const margin = Number(node.attrs.margin ?? 12)
    const styles: string[] = [
      "display:block",
      "max-width:100%",
      `border-radius:${node.attrs.borderRadius || 8}px`,
    ]

    if (mode === "wrap-left") {
      styles.push(
        `float:left`,
        `width:${node.attrs.width || 320}px`,
        node.attrs.height ? `height:${node.attrs.height}px` : "",
        `margin-right:${margin}px`,
        `margin-bottom:${Math.max(6, margin / 2)}px`,
        `object-fit:cover`
      )
    } else if (mode === "wrap-right") {
      styles.push(
        `float:right`,
        `width:${node.attrs.width || 320}px`,
        node.attrs.height ? `height:${node.attrs.height}px` : "",
        `margin-left:${margin}px`,
        `margin-bottom:${Math.max(6, margin / 2)}px`,
        `object-fit:cover`
      )
    } else if (mode === "full") {
      styles.push(`float:none`, `width:100%`, `margin:8px 0`, `clear:both`)
    } else {
      // center
      styles.push(
        `float:none`,
        `margin:8px auto`,
        `clear:both`,
        `width:${node.attrs.width || 320}px`
      )
    }

    return ["img", { ...HTMLAttributes, style: styles.filter(Boolean).join(";") }]
  },

  addNodeView() {
    return ReactNodeViewRenderer(SimpleImageWordNodeView)
  },
})
