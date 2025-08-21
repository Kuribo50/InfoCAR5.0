import { mergeAttributes, Node, PasteRule } from "@tiptap/core"
import type { Node as ProseMirrorNode } from "@tiptap/pm/model"
import { ReactNodeViewRenderer } from "@tiptap/react"
import VideoNodeView from "@/components/editor/VideoNodeView"


type Align = "left" | "center" | "right"

export interface VideoOptions {
  HTMLAttributes: Record<string, unknown>
  youtubeNoCookie: boolean
  defaultAspectRatio: number // ej. 16/9 = 1.777...
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    video: {
      setVideo: (attrs: {
        src: string
        controls?: boolean
        autoplay?: boolean
        loop?: boolean
        width?: number
        align?: Align
        poster?: string
        caption?: string
        aspectRatio?: number
        nocookie?: boolean
        dx?: number
        dy?: number
      }) => ReturnType

      updateVideo: (attrs: Partial<{
        src: string
        controls: boolean
        autoplay: boolean
        loop: boolean
        width: number
        align: Align
        poster: string
        caption: string
        aspectRatio: number
        muted: boolean
        playsinline: boolean
        nocookie: boolean
        dx: number
        dy: number
      }>) => ReturnType

      setVideoAlign: (align: Align) => ReturnType
      setVideoWidth: (width: number) => ReturnType
      setVideoCaption: (caption: string) => ReturnType
      restoreVideoDefaults: () => ReturnType
      alignLeft: () => ReturnType
      alignCenter: () => ReturnType
      alignRight: () => ReturnType
      increaseVideoWidth: (delta?: number) => ReturnType
      decreaseVideoWidth: (delta?: number) => ReturnType
    }
  }
}

/* ---------- Helpers proveedor ---------- */
const YT_ID_RE = /(?:v=|\/shorts\/|youtu\.be\/)([A-Za-z0-9_-]{6,})/
const VIMEO_ID_RE = /vimeo\.com\/(\d+)/

export function toYouTubeId(url: string): string | null {
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\./, "")
    if (host === "youtu.be") return u.pathname.replace(/^\//, "") || null
    if (host.endsWith("youtube.com")) {
      const id = u.searchParams.get("v")
      if (id) return id
      const m = u.pathname.match(/\/shorts\/([A-Za-z0-9_-]{6,})/)
      if (m) return m[1]
    }
  } catch {}
  const m = url.match(YT_ID_RE)
  return m ? m[1] : null
}

export function toVimeoId(url: string): string | null {
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\./, "")
    if (host === "vimeo.com") {
      const id = u.pathname.replace(/^\//, "").split("/")[0]
      return /^\d+$/.test(id) ? id : null
    }
  } catch {}
  const m = url.match(VIMEO_ID_RE)
  return m ? m[1] : null
}

export function isDirectVideo(url: string): boolean {
  return /\.(mp4|webm|ogv?|m4v)(\?.*)?$/i.test(url) || url.startsWith("data:video/")
}

/* ---------- Extensión ---------- */

export const Video = Node.create<VideoOptions>({
  name: "video",
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,

  addOptions() {
    return {
      HTMLAttributes: {
        class: "video-node",
        style: "width:100%;height:auto;display:block",
      },
      youtubeNoCookie: true,
      defaultAspectRatio: 16 / 9,
    }
  },

  addNodeView() {
    return ReactNodeViewRenderer(VideoNodeView)
  },

  addAttributes() {
    return {
      src: {
        default: null,
        parseHTML: el => (el as HTMLElement).getAttribute("src") || null,
        renderHTML: attrs => (attrs.src ? { src: attrs.src } : {}),
      },
      width: {
        default: 100 as number,
        parseHTML: el => {
          const style = (el as HTMLElement).getAttribute("style") || ""
          const m = /width:\s*(\d+)%/i.exec(style)
          return m ? Number(m[1]) : 100
        },
        renderHTML: () => ({}),
      },
      align: {
        default: "center" as Align,
        parseHTML: el => {
          const style = (el as HTMLElement).getAttribute("style") || ""
          if (/margin-left:\s*auto/i.test(style) && /margin-right:\s*auto/i.test(style)) return "center"
          if (/margin-left:\s*auto/i.test(style)) return "right"
          if (/margin-right:\s*auto/i.test(style)) return "left"
          return "center"
        },
        renderHTML: () => ({}),
      },
      // desplazamiento (visual) via transform para drag libre sin romper layout
      dx: { default: 0 },
      dy: { default: 0 },

      controls: {
        default: true,
        parseHTML: el => (el as HTMLVideoElement).hasAttribute("controls"),
        renderHTML: attrs => (attrs.controls ? { controls: "true" } : {}),
      },
      autoplay: {
        default: false,
        parseHTML: el => (el as HTMLVideoElement).hasAttribute("autoplay"),
        renderHTML: attrs => (attrs.autoplay ? { autoplay: "true" } : {}),
      },
      loop: {
        default: false,
        parseHTML: el => (el as HTMLVideoElement).hasAttribute("loop"),
        renderHTML: attrs => (attrs.loop ? { loop: "true" } : {}),
      },
      muted: {
        default: false,
        parseHTML: el => (el as HTMLVideoElement).hasAttribute("muted"),
        renderHTML: attrs => (attrs.muted ? { muted: "true" } : {}),
      },
      playsinline: {
        default: true,
        parseHTML: el => (el as HTMLVideoElement).hasAttribute("playsinline"),
        renderHTML: attrs => (attrs.playsinline ? { playsinline: "true" } : {}),
      },
      poster: {
        default: null,
        parseHTML: el => (el as HTMLVideoElement).getAttribute("poster"),
        renderHTML: attrs => (attrs.poster ? { poster: attrs.poster } : {}),
      },
      caption: {
        default: null,
        parseHTML: el => (el as HTMLElement).getAttribute("data-caption"),
        renderHTML: attrs => (attrs.caption ? { "data-caption": attrs.caption } : {}),
      },
      aspectRatio: {
        default: null as number | null, // si null usa options.defaultAspectRatio
        parseHTML: el => {
          const style = (el as HTMLElement).getAttribute("style") || ""
          const m = /--video-aspect:\s*([0-9.]+)/i.exec(style)
          return m ? Number(m[1]) : null
        },
        renderHTML: attrs => (attrs.aspectRatio ? { style: `--video-aspect:${attrs.aspectRatio};` } : {}),
      },
      nocookie: {
        default: true, // respeta youtube-nocookie por defecto
        parseHTML: el => {
          const val = (el as HTMLElement).getAttribute("data-nocookie")
          return val == null ? true : val === "true"
        },
        renderHTML: attrs => ({ "data-nocookie": String(!!attrs.nocookie) }),
      },
    }
  },

  parseHTML() {
    return [
      { tag: "video" },
      {
        tag: "iframe",
        getAttrs: el => {
          const src = (el as HTMLIFrameElement).getAttribute("src") || ""
          if (toYouTubeId(src) || toVimeoId(src)) return {}
          return false
        },
      },
    ]
  },

  renderHTML({ HTMLAttributes, node }) {
    const width = node.attrs.width || 100
    const align = (node.attrs.align as Align) || "center"
    const aspect = node.attrs.aspectRatio || this.options.defaultAspectRatio
    const dx = Number(node.attrs.dx || 0)
    const dy = Number(node.attrs.dy || 0)

    const baseStyle = [
      `width:${width}%`,
      "height:auto",
      "display:block",
      aspect ? `--video-aspect:${aspect}` : "",
      // alineación
      align === "center" ? "margin-left:auto;margin-right:auto" : align === "right" ? "margin-left:auto" : "",
      // transform para drag visual
      (dx || dy) ? `transform:translate3d(${dx}px, ${dy}px, 0)` : "",
    ].filter(Boolean).join(";")

    const attrs = mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
      style: `${HTMLAttributes?.style || ""};${baseStyle}`.replace(/^;/, ""),
      "data-align": align,
    })

    const src: string = node.attrs.src
    if (!src) return ["span", {}, "[video sin src]"]

    // Proveedores
    const ytId = toYouTubeId(src)
    const vmId = toVimeoId(src)

    if (ytId || vmId) {
      const ytHost = node.attrs.nocookie ? "https://www.youtube-nocookie.com" : "https://www.youtube.com"
      const embed = ytId
        ? `${ytHost}/embed/${ytId}?modestbranding=1&rel=0`
        : `https://player.vimeo.com/video/${vmId}`

      const wrapperAttrs = {
        class: "video-embed",
        style: [
          "position:relative",
          `width:${width}%`,
          align === "center" ? "margin-left:auto;margin-right:auto" : align === "right" ? "margin-left:auto" : "",
          // mantener aspect ratio vía padding-top
          `padding-top:${100 / (aspect || this.options.defaultAspectRatio)}%`,
          "overflow:hidden",
          "border-radius:0.5rem",
          (dx || dy) ? `transform:translate3d(${dx}px, ${dy}px, 0)` : "",
        ].join(";"),
        "data-align": align,
      }

      const iframeAttrs = mergeAttributes({
        class: "video-embed-iframe",
        src: embed,
        allow:
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
        allowfullscreen: "true",
        loading: "lazy",
        referrerpolicy: "strict-origin-when-cross-origin",
        title: "Video embed", // accesibilidad
      })

      return ["div", wrapperAttrs, ["iframe", iframeAttrs]]
    }

    // Archivo directo o data URL
    const videoAttrs = mergeAttributes(attrs, {
      preload: "metadata",
      controls: node.attrs.controls !== false ? "true" : undefined,
      autoplay: node.attrs.autoplay ? "true" : undefined,
      loop: node.attrs.loop ? "true" : undefined,
      muted: node.attrs.autoplay ? "true" : node.attrs.muted ? "true" : undefined, // autoplay seguro
      playsinline: "true",
      poster: node.attrs.poster || undefined,
      title: "Video",
      // usamos aspect ratio con wrapper en el NodeView; en HTML estático mantenemos simple
    })

    // Detecta MIME si es posible
    let type = ""
    if (src.startsWith("data:")) {
      const match = /^data:([^;]+)/.exec(src)
      type = match ? match[1] : ""
    } else if (/\.mp4(\?|#|$)/i.test(src)) type = "video/mp4"
    else if (/\.webm(\?|#|$)/i.test(src)) type = "video/webm"
    else if (/\.(ogv?|ogg)(\?|#|$)/i.test(src)) type = "video/ogg"

    if (type) {
      return ["video", videoAttrs, ["source", { src, type }]]
    }
    return ["video", videoAttrs]
  },

  addCommands() {
    return {
      setVideo:
        (attrs) =>
        ({ commands }) => {
          const next = {
            src: attrs.src,
            width: typeof attrs.width === "number" ? Math.max(10, Math.min(100, attrs.width)) : 100,
            align: (attrs.align as Align) || "center",
            controls: attrs.controls ?? true,
            autoplay: !!attrs.autoplay,
            loop: !!attrs.loop,
            poster: attrs.poster ?? null,
            caption: attrs.caption ?? null,
            aspectRatio: attrs.aspectRatio ?? null,
            nocookie: attrs.nocookie ?? true,
            dx: typeof attrs.dx === "number" ? attrs.dx : 0,
            dy: typeof attrs.dy === "number" ? attrs.dy : 0,
          }
          return commands.insertContent({ type: this.name, attrs: next })
        },

      updateVideo:
        (attrs) =>
        ({ tr, state, dispatch }) => {
          const { selection } = state
          let updated = false
          state.doc.nodesBetween(selection.from, selection.to, (node: ProseMirrorNode, pos2) => {
            if (node.type.name === this.name) {
              const newAttrs = { ...node.attrs, ...attrs }
              if (typeof newAttrs.width === "number")
                newAttrs.width = Math.max(10, Math.min(100, newAttrs.width))
              if (newAttrs.autoplay) {
                newAttrs.muted = true
                newAttrs.playsinline = true
              }
              tr.setNodeMarkup(pos2, undefined, newAttrs)
              updated = true
            }
          })
          if (updated && dispatch) dispatch(tr)
          return updated
        },

      setVideoAlign:
        (align) =>
        ({ chain }) =>
          chain().updateAttributes(this.name, { align }).run(),

      setVideoWidth:
        (width) =>
        ({ chain }) =>
          chain().updateAttributes(this.name, { width: Math.max(10, Math.min(100, width)) }).run(),

      setVideoCaption:
        (caption) =>
        ({ chain }) =>
          chain().updateAttributes(this.name, { caption }).run(),

      restoreVideoDefaults:
        () =>
        ({ chain }) =>
          chain().updateAttributes(this.name, { width: 100, align: "center", dx: 0, dy: 0 }).run(),

      alignLeft:
        () =>
        ({ chain }) =>
          chain().updateAttributes(this.name, { align: "left" as Align }).run(),

      alignCenter:
        () =>
        ({ chain }) =>
          chain().updateAttributes(this.name, { align: "center" as Align }).run(),

      alignRight:
        () =>
        ({ chain }) =>
          chain().updateAttributes(this.name, { align: "right" as Align }).run(),

      increaseVideoWidth:
        (delta = 10) =>
        ({ state, chain }) => {
          const { selection } = state
          let done = false
          state.doc.nodesBetween(selection.from, selection.to, (node: ProseMirrorNode, pos2) => {
            if (node.type.name === this.name) {
              const next = Math.max(10, Math.min(100, (node.attrs.width || 100) + delta))
              chain().setNodeSelection(pos2).updateAttributes(this.name, { width: next }).run()
              done = true
            }
          })
          return done
        },

      decreaseVideoWidth:
        (delta = 10) =>
        ({ state, chain }) => {
          const { selection } = state
          let done = false
          state.doc.nodesBetween(selection.from, selection.to, (node: ProseMirrorNode, pos2) => {
            if (node.type.name === this.name) {
              const next = Math.max(10, Math.min(100, (node.attrs.width || 100) - delta))
              chain().setNodeSelection(pos2).updateAttributes(this.name, { width: next }).run()
              done = true
            }
          })
          return done
        },
    }
  },

  addPasteRules() {
    const re =
      /(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=[A-Za-z0-9_-]{6,}|youtu\.be\/[A-Za-z0-9_-]{6,}|youtube\.com\/shorts\/[A-Za-z0-9_-]{6,}|vimeo\.com\/\d+)[^\s]*)/gi
    return [
      new PasteRule({
        find: re,
        handler: ({ range, match, chain }) => {
          const url = match[0]
          if (toYouTubeId(url) || toVimeoId(url) || isDirectVideo(url)) {
            chain()
              .insertContentAt(range, {
                type: this.name,
                attrs: { src: url, width: 100, align: "center", controls: true, nocookie: true },
              })
              .run()
          }
        },
      }),
    ]
  },
})

export default Video
