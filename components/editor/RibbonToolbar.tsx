"use client"

import { useEffect, useState } from "react"
import type { Editor } from "@tiptap/react"

// shadcn/ui
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Toggle } from "@/components/ui/toggle"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import Image from "next/image"

// Icons
import {
  RiBold, RiItalic, RiUnderline, RiStrikethrough, RiDoubleQuotesL,
  RiListUnordered, RiListOrdered, RiText, RiInkBottleLine,
  RiAlignLeft, RiAlignCenter, RiAlignRight, RiAlignJustify,
  RiImageAddLine, RiFileGifLine, RiLink, RiVideoAddLine, RiTableLine,
  RiH1, RiH2, RiH3, RiArrowGoBackLine as RiUndo2, RiArrowGoForwardLine,
  RiMagicLine, RiIndentIncrease, RiIndentDecrease, RiFontSize,
  RiBrush2Line, RiEraserLine, RiMore2Fill,
} from "react-icons/ri"
import { TbCode, TbCircleCheck, TbAlertTriangle } from "react-icons/tb"
import { AiOutlineClear } from "react-icons/ai"

/* ────────────────────── Constantes ────────────────────── */
const fonts = ["Inter","Georgia","Times New Roman","Garamond","Arial","Helvetica","Courier New","Fira Code","Monaco","System UI"]
const fontSizes = ["12px","13px","14px","15px","16px","18px","20px","22px","24px","28px","32px"]
const colors = ["#111827","#374151","#6B7280","#9CA3AF","#D1D5DB","#EF4444","#F59E0B","#10B981","#3B82F6","#6366F1","#EC4899","#14B8A6","#22C55E","#FB923C","#F472B6"]
const highlightColors = ["#FEF3C7","#DCFCE7","#E0E7FF","#FEE2E2","#F3F4F6","#FAE8FF","#EDE9FE","#D1FAE5","#FEF9E7","#F0F9FF","#FDF2F8","#F7FEE7","#FFFBEB","#F3E8FF","#EFF6FF","#ECFDF5"]

/* ────────────────────── Utils UI ────────────────────── */
function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 rounded-xl border bg-background p-1.5 shadow-sm">
      <span className="hidden sm:inline text-[10px] font-semibold tracking-wide text-muted-foreground px-1 select-none">
        {title}
      </span>
      <Separator orientation="vertical" className="hidden sm:block h-6" />
      <div className="flex items-center gap-0.5 flex-wrap">{children}</div>
    </div>
  )
}

function TablePicker({ onInsertTable, disabled }: { onInsertTable: (r: number, c: number) => void; disabled?: boolean }) {
  const [hover, setHover] = useState<{ r: number; c: number } | null>(null)
  const max = 8
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" disabled={disabled} className="h-9">
          <RiTableLine className="mr-2 h-4 w-4" /> Tabla
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[260px]">
        <div className="text-xs font-medium text-muted-foreground mb-2">Selecciona tamaño</div>
        <div className="grid grid-cols-8 gap-1">
          {Array.from({ length: max * max }).map((_, i) => {
            const r = Math.floor(i / max) + 1
            const c = (i % max) + 1
            const active = hover && r <= hover.r && c <= hover.c
            return (
              <button
                key={i}
                className={`h-6 w-6 rounded border ${active ? "bg-primary/20 border-primary" : "bg-muted/40"}`}
                onMouseEnter={() => setHover({ r, c })}
                onClick={() => onInsertTable(r, c)}
              />
            )
          })}
        </div>
        <div className="mt-2 text-xs">{hover ? `${hover.r}×${hover.c}` : "—"}</div>
      </PopoverContent>
    </Popover>
  )
}

/* ────────────────────── Props ────────────────────── */
export type RibbonToolbarProps = {
  editor: Editor
  onInsertImages: (files: File[]) => void
  onAddPoll: () => void
  increaseFontSize: () => void
  decreaseFontSize: () => void
}

/* ────────────────────── Componente ────────────────────── */
export function RibbonToolbar({
  editor,
  onInsertImages,
  onAddPoll,
  increaseFontSize,
  decreaseFontSize,
}: RibbonToolbarProps) {
  const [activeTab, setActiveTab] = useState<"inicio" | "insertar" | "estilos">("inicio")

  // Modales e inputs
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState("")
  const [linkText, setLinkText] = useState("")
  const [gifOpen, setGifOpen] = useState(false)
  const [gifUrl, setGifUrl] = useState("")
  const [gifObjectUrl, setGifObjectUrl] = useState<string | null>(null)
  const [imageOpen, setImageOpen] = useState(false)
  const [imageUrl, setImageUrl] = useState("")
  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [videoOpen, setVideoOpen] = useState(false)
  const [videoUrl, setVideoUrl] = useState("")
  const [videoFileName, setVideoFileName] = useState<string>("")
  const [videoControls, setVideoControls] = useState(true)
  const [videoAutoplay, setVideoAutoplay] = useState(false)
  const [videoLoop, setVideoLoop] = useState(false)
  const [videoUploading, setVideoUploading] = useState(false)
  const [videoProgress, setVideoProgress] = useState(0)

  const disabled = !editor || !editor.isEditable

  // ── Comprobaciones seguras (evitan tu error)
  const hasHistory = !!editor?.extensionManager.extensions.find((e) => e.name === "history")
  const hasTextStyle = !!editor?.extensionManager.extensions.find((e) => e.name === "textStyle")
  const hasFontFamily = !!editor?.extensionManager.extensions.find((e) => e.name === "fontFamily")

  const safeCan = <T extends () => boolean>(fn: T | undefined) => {
    try { return fn ? fn() : false } catch { return false }
  }

  // TipTap recomienda chain().undo().run() dentro de can() para probar sin mutar
  const canUndo = !!(editor && hasHistory && safeCan(() => editor.can().chain().undo().run()))
  const canRedo = !!(editor && hasHistory && safeCan(() => editor.can().chain().redo().run()))

  // Fuente actual (lee de textStyle si existe; si no, del DOM)
  const [currentFontFamily, setCurrentFontFamily] = useState<string | undefined>()
  const [currentFontSize, setCurrentFontSize] = useState<string | undefined>()

  const normalizeFontFamily = (value?: string): string | undefined =>
    value?.split(",")[0]?.trim().replace(/^['"]|['"]$/g, "") || undefined

  useEffect(() => {
    if (!editor) return
    const update = () => {
      let family: string | undefined
      let size: string | undefined

      if (hasTextStyle) {
        const attrs = editor.getAttributes("textStyle") as { fontFamily?: string; fontSize?: string }
        family = attrs?.fontFamily
        size = attrs?.fontSize
      }

      if (!family || !size) {
        const sel = typeof window !== "undefined" ? window.getSelection() : null
        const anchor = sel?.anchorNode || null
        const el =
          anchor && (anchor as any).nodeType === Node.ELEMENT_NODE
            ? (anchor as HTMLElement)
            : (anchor as any)?.parentElement || null

        if (el) {
          const cs = window.getComputedStyle(el)
          family = family || cs.fontFamily
          size = size || cs.fontSize
        }
      }

      setCurrentFontFamily(normalizeFontFamily(family))
      setCurrentFontSize(size)
    }
    update()
    editor.on("selectionUpdate", update)
    editor.on("transaction", update)
    return () => {
      editor.off("selectionUpdate", update)
      editor.off("transaction", update)
    }
  }, [editor, hasTextStyle])

  // Inserciones
  const insertTable = (rows: number, cols: number) =>
    editor.chain().focus().insertTable({ rows, cols, withHeaderRow: true }).run()

  const insertGifByUrl = (url: string) => {
    if (!url.trim()) return
    let ok = editor.chain().focus().setImage({ src: url.trim(), alt: "GIF" }).run()
    if (!ok) {
      editor.commands.setTextSelection(editor.state.doc.content.size)
      ok = editor.chain().focus().setImage({ src: url.trim(), alt: "GIF" }).run()
    }
  }

  const insertImageByUrl = (url: string) => {
    if (!url.trim()) return
    let ok = editor.chain().focus().setImage({ src: url.trim(), alt: "" }).run()
    if (!ok) {
      editor.commands.setTextSelection(editor.state.doc.content.size)
      ok = editor.chain().focus().setImage({ src: url.trim(), alt: "" }).run()
    }
  }

  const insertVideoByUrl = (url: string, controls: boolean, autoplay: boolean, loop: boolean) => {
    if (!url.trim()) return
    const attrs = { src: url.trim(), controls, autoplay, loop }
    let ok = editor.chain().focus().setVideo(attrs).run()
    if (!ok) {
      editor.commands.setTextSelection(editor.state.doc.content.size)
      ok = editor.chain().focus().setVideo(attrs).run()
    }
    if (!ok) editor.chain().focus().insertContent({ type: "paragraph", content: [{ type: "text", text: attrs.src }] }).run()
  }

  const cleanupImagePreviews = () => {
    try { imagePreviews.forEach((u) => URL.revokeObjectURL(u)) } catch {}
    setImagePreviews([])
    setImageFiles([])
  }

  // Responsive overflow
  const [isMobile, setIsMobile] = useState(false)
  useEffect(() => {
    const check = () => setIsMobile(window.matchMedia("(max-width: 640px)").matches)
    check()
    const mq = window.matchMedia("(max-width: 640px)")
    mq.addEventListener("change", check)
    return () => mq.removeEventListener("change", check)
  }, [])

  return (
    <div className="w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
      {/* Tabs + History */}
      <div className="flex items-center justify-between px-2 py-1">
        <div className="flex items-center gap-1">
          {(["inicio","insertar","estilos"] as const).map(t => (
            <Button
              key={t}
              variant={activeTab === t ? "secondary" : "ghost"}
              size="sm"
              className="h-7 px-2 rounded-lg"
              onClick={() => setActiveTab(t)}
            >
              {t[0]?.toUpperCase() + t.slice(1)}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-1 rounded-xl border bg-background p-0.5 shadow-sm">
          <Button
            variant="ghost"
            size="icon"
            disabled={!canUndo}
            onClick={() => hasHistory && editor.chain().focus().undo().run()}
            className="h-8 w-8"
            title="Deshacer"
          >
            <RiUndo2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            disabled={!canRedo}
            onClick={() => hasHistory && editor.chain().focus().redo().run()}
            className="h-8 w-8"
            title="Rehacer"
          >
            <RiArrowGoForwardLine className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Ribbon content */}
      <div className="px-2 pb-2">
        {activeTab === "inicio" && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Fuentes */}
            <Group title="Fuente">
              <Select
                onValueChange={(v) => hasFontFamily && editor.chain().focus().setFontFamily(v).run()}
                value={currentFontFamily}
                disabled={disabled || !hasFontFamily}
              >
                <SelectTrigger className="w-40 h-8 text-sm border-0 focus:ring-0">
                  <SelectValue placeholder="Fuente" />
                </SelectTrigger>
                <SelectContent className="max-h-64">
                  <ScrollArea className="h-52">
                    {fonts.map((f) => (
                      <SelectItem key={f} value={f} style={{ fontFamily: f }}>
                        {f}
                      </SelectItem>
                    ))}
                  </ScrollArea>
                </SelectContent>
              </Select>
              <Separator orientation="vertical" className="h-6" />
              <Select
                onValueChange={(v) => hasTextStyle && editor.chain().focus().setMark("textStyle", { fontSize: v }).run()}
                value={currentFontSize && fontSizes.includes(currentFontSize) ? currentFontSize : undefined}
                disabled={disabled || !hasTextStyle}
              >
                <SelectTrigger className="w-28 h-8 text-sm border-0 focus:ring-0">
                  <SelectValue placeholder="Tamaño" />
                </SelectTrigger>
                <SelectContent>
                  {fontSizes.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="sm" className="h-7 px-2" onClick={decreaseFontSize} disabled={disabled || !hasTextStyle}>
                  <RiFontSize className="h-4 w-4" />-
                </Button>
                <Button variant="outline" size="sm" className="h-7 px-2" onClick={increaseFontSize} disabled={disabled || !hasTextStyle}>
                  <RiFontSize className="h-4 w-4" />+
                </Button>
              </div>
            </Group>

            {/* Inline */}
            <Group title="Formato">
              <Toggle size="sm" pressed={editor.isActive("bold")} onPressedChange={() => editor.chain().focus().toggleBold().run()}>
                <RiBold className="h-4 w-4" />
              </Toggle>
              <Toggle size="sm" pressed={editor.isActive("italic")} onPressedChange={() => editor.chain().focus().toggleItalic().run()}>
                <RiItalic className="h-4 w-4" />
              </Toggle>
              <Toggle size="sm" pressed={editor.isActive("underline")} onPressedChange={() => editor.chain().focus().toggleUnderline().run()}>
                <RiUnderline className="h-4 w-4" />
              </Toggle>
              <Toggle size="sm" pressed={editor.isActive("strike")} onPressedChange={() => editor.chain().focus().toggleStrike().run()}>
                <RiStrikethrough className="h-4 w-4" />
              </Toggle>
              <Separator orientation="vertical" className="h-6" />
              <Toggle size="sm" pressed={editor.isActive("blockquote")} onPressedChange={() => editor.chain().focus().toggleBlockquote().run()}>
                <RiDoubleQuotesL className="h-4 w-4" />
              </Toggle>
              <Separator orientation="vertical" className="h-6" />
              <Toggle size="sm" pressed={editor.isActive({ textAlign: "left" })} onPressedChange={() => editor.chain().focus().setTextAlign("left").run()}>
                <RiAlignLeft className="h-4 w-4" />
              </Toggle>
              <Toggle size="sm" pressed={editor.isActive({ textAlign: "center" })} onPressedChange={() => editor.chain().focus().setTextAlign("center").run()}>
                <RiAlignCenter className="h-4 w-4" />
              </Toggle>
              <Toggle size="sm" pressed={editor.isActive({ textAlign: "right" })} onPressedChange={() => editor.chain().focus().setTextAlign("right").run()}>
                <RiAlignRight className="h-4 w-4" />
              </Toggle>
              <Toggle size="sm" pressed={editor.isActive({ textAlign: "justify" })} onPressedChange={() => editor.chain().focus().setTextAlign("justify").run()}>
                <RiAlignJustify className="h-4 w-4" />
              </Toggle>
            </Group>

            {/* Colores */}
            <Group title="Colores">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Color de texto">
                    <RiText className="h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-72">
                  <div className="p-2">
                    <Label className="text-xs">Color de texto</Label>
                    <div className="grid grid-cols-8 gap-2 mt-2">
                      {colors.map((c) => (
                        <button key={c} className="h-7 w-7 rounded border" style={{ backgroundColor: c }} onClick={() => editor.chain().focus().setColor(c).run()} />
                      ))}
                    </div>
                    <Button variant="outline" size="sm" className="w-full mt-3 h-7 text-xs" onClick={() => editor.chain().focus().unsetColor().run()}>
                      Quitar color
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Resaltado">
                    <RiInkBottleLine className="h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-72">
                  <div className="p-2">
                    <Label className="text-xs">Resaltado</Label>
                    <div className="grid grid-cols-8 gap-2 mt-2">
                      {highlightColors.map((c) => (
                        <button key={c} className="h-7 w-7 rounded border" style={{ backgroundColor: c }} onClick={() => editor.chain().focus().setHighlight({ color: c }).run()} />
                      ))}
                    </div>
                    <Button variant="outline" size="sm" className="w-full mt-3 h-7 text-xs" onClick={() => editor.chain().focus().unsetHighlight().run()}>
                      Quitar resaltado
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </Group>

            {/* Overflow en móvil */}
            {isMobile && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9">
                    <RiMore2Fill className="h-4 w-4 mr-2" /> Más
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Acciones rápidas</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => setActiveTab("insertar")}>Insertar…</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setActiveTab("estilos")}>Estilos…</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => editor.chain().focus().clearNodes().run()}>
                    <AiOutlineClear className="mr-2 h-4 w-4" /> Limpiar nodos
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        )}

        {activeTab === "insertar" && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Títulos */}
            <Group title="Títulos">
              <Button variant={editor.isActive("heading", { level: 1 }) ? "secondary" : "ghost"} size="sm" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className="h-8">
                <RiH1 className="h-4 w-4" />
              </Button>
              <Button variant={editor.isActive("heading", { level: 2 }) ? "secondary" : "ghost"} size="sm" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className="h-8">
                <RiH2 className="h-4 w-4" />
              </Button>
              <Button variant={editor.isActive("heading", { level: 3 }) ? "secondary" : "ghost"} size="sm" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className="h-8">
                <RiH3 className="h-4 w-4" />
              </Button>
            </Group>

            {/* Listas y sangría */}
            <Group title="Listas">
              <Toggle size="sm" pressed={editor.isActive("bulletList")} onPressedChange={() => editor.chain().focus().toggleBulletList().run()}>
                <RiListUnordered className="h-4 w-4" />
              </Toggle>
              <Toggle size="sm" pressed={editor.isActive("orderedList")} onPressedChange={() => editor.chain().focus().toggleOrderedList().run()}>
                <RiListOrdered className="h-4 w-4" />
              </Toggle>
              <Separator orientation="vertical" className="h-6" />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => editor.isActive("listItem") && editor.chain().focus().sinkListItem("listItem").run()}
                disabled={!editor.isActive("listItem") || disabled}
                className="h-8 w-8"
                title="Aumentar sangría"
              >
                <RiIndentIncrease className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => editor.isActive("listItem") && editor.chain().focus().liftListItem("listItem").run()}
                disabled={!editor.isActive("listItem") || disabled}
                className="h-8 w-8"
                title="Disminuir sangría"
              >
                <RiIndentDecrease className="h-4 w-4" />
              </Button>
            </Group>

            {/* Insertar */}
            <Group title="Insertar">
              <Button variant="outline" size="sm" className="h-9" onClick={() => setImageOpen(true)}>
                <RiImageAddLine className="h-4 w-4 mr-2" /> Imagen
              </Button>
              <Button variant="outline" size="sm" className="h-9" onClick={() => setGifOpen(true)}>
                <RiFileGifLine className="h-4 w-4 mr-2" /> Insertar GIF
              </Button>
              <Button variant="outline" size="sm" className="h-9" onClick={() => setVideoOpen(true)}>
                <RiVideoAddLine className="h-4 w-4 mr-2" /> Insertar Video
              </Button>

              {/* Enlace */}
              <Dialog open={linkOpen} onOpenChange={(open) => { setLinkOpen(open); if (!open) { setLinkUrl(""); setLinkText("") } }}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9">
                    <RiLink className="h-4 w-4 mr-2" /> Enlace
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Insertar enlace</DialogTitle>
                    <DialogDescription>Ingresa la URL y opcionalmente el texto visible.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="url" className="text-sm font-medium">URL *</Label>
                      <Input
                        id="url"
                        placeholder="https://ejemplo.com"
                        value={linkUrl}
                        onChange={(e) => setLinkUrl(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && linkUrl.trim()) {
                            const finalText = linkText.trim() || linkUrl
                            editor.chain().focus().insertContent(`<a href="${linkUrl.trim()}">${finalText}</a>`).run()
                            setLinkOpen(false); setLinkUrl(""); setLinkText("")
                          }
                        }}
                      />
                    </div>
                    <div>
                      <Label htmlFor="text" className="text-sm font-medium">Texto (opcional)</Label>
                      <Input
                        id="text"
                        placeholder="Deja vacío para usar la URL"
                        value={linkText}
                        onChange={(e) => setLinkText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && linkUrl.trim()) {
                            const finalText = linkText.trim() || linkUrl
                            editor.chain().focus().insertContent(`<a href="${linkUrl.trim()}">${finalText}</a>`).run()
                            setLinkOpen(false); setLinkUrl(""); setLinkText("")
                          }
                        }}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={() => setLinkOpen(false)} variant="outline">Cancelar</Button>
                    <Button
                      onClick={() => {
                        if (linkUrl.trim()) {
                          const finalText = linkText.trim() || linkUrl
                          editor.chain().focus().insertContent(`<a href="${linkUrl.trim()}">${finalText}</a>`).run()
                          setLinkOpen(false); setLinkUrl(""); setLinkText("")
                        }
                      }}
                      disabled={!linkUrl.trim()}
                    >
                      Insertar enlace
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <TablePicker onInsertTable={insertTable} disabled={disabled} />
              <Button variant="outline" size="sm" onClick={onAddPoll} className="h-9">
                <RiMagicLine className="h-4 w-4 mr-2" /> Encuesta
              </Button>
            </Group>

            {/* Modal Imagen */}
            <Dialog open={imageOpen} onOpenChange={(open) => { setImageOpen(open); if (!open) { cleanupImagePreviews(); setImageUrl("") } }}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Insertar imagen</DialogTitle>
                  <DialogDescription>Ingresa una URL o súbela desde tu equipo.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="imageUrl" className="text-sm font-medium">URL</Label>
                    <Input
                      id="imageUrl"
                      placeholder="https://ejemplo.com/imagen.jpg"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && imageUrl.trim()) {
                          insertImageByUrl(imageUrl); setImageOpen(false); setImageUrl(""); cleanupImagePreviews()
                        }
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      id="imageFilesModal"
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || [])
                        if (files.length) {
                          setImageFiles(files)
                          const urls = files.map((f) => URL.createObjectURL(f))
                          setImagePreviews(urls)
                        }
                      }}
                    />
                    <Button asChild variant="outline" className="h-9">
                      <label htmlFor="imageFilesModal" className="cursor-pointer">Subir desde tu PC</label>
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[40vh] overflow-auto mt-4">
                  {imageUrl.trim() && (
                    <div className="rounded border bg-gray-50 p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imageUrl.trim()} alt="preview-url" className="w-full h-32 object-cover rounded" />
                      <div className="mt-1 text-[11px] text-gray-600 truncate" title={imageUrl.trim()}>
                        {imageUrl.trim()}
                      </div>
                    </div>
                  )}
                  {imagePreviews.map((src, idx) => (
                    <div key={idx} className="rounded border bg-gray-50 p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`preview-${idx}`} className="w-full h-32 object-cover rounded" />
                      <div className="mt-1 text-[11px] text-gray-600 truncate" title={imageFiles[idx]?.name || "imagen"}>
                        {imageFiles[idx]?.name || "imagen"}
                      </div>
                    </div>
                  ))}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setImageOpen(false)}>Cancelar</Button>
                  <Button
                    onClick={() => {
                      if (imageUrl.trim()) insertImageByUrl(imageUrl)
                      if (imageFiles.length) onInsertImages(imageFiles)
                      setImageOpen(false); setImageUrl(""); cleanupImagePreviews()
                    }}
                    disabled={!imageUrl.trim() && !imageFiles.length}
                  >
                    Insertar {imageFiles.length ? `(${imageFiles.length})` : ""}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Modal GIF */}
            <Dialog open={gifOpen} onOpenChange={(open) => {
              setGifOpen(open)
              if (!open) { setGifUrl(""); if (gifObjectUrl) { try { URL.revokeObjectURL(gifObjectUrl) } catch {} } setGifObjectUrl(null) }
            }}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Insertar GIF</DialogTitle>
                  <DialogDescription>URL o archivo local.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="gifUrl" className="text-sm font-medium">URL del GIF</Label>
                    <Input
                      id="gifUrl"
                      placeholder="https://ejemplo.com/animacion.gif"
                      value={gifUrl}
                      onChange={(e) => setGifUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && gifUrl.trim()) {
                          insertGifByUrl(gifUrl); setGifOpen(false); setGifUrl(""); if (gifObjectUrl) { try { URL.revokeObjectURL(gifObjectUrl) } catch {} } setGifObjectUrl(null)
                        }
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      id="gifFile"
                      type="file"
                      accept="image/gif,image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null
                        if (f) {
                          const url = URL.createObjectURL(f)
                          if (gifObjectUrl) { try { URL.revokeObjectURL(gifObjectUrl) } catch {} }
                          setGifObjectUrl(url); setGifUrl(url)
                        } else {
                          setGifUrl(""); if (gifObjectUrl) { try { URL.revokeObjectURL(gifObjectUrl) } catch {} } setGifObjectUrl(null)
                        }
                      }}
                    />
                    <Button asChild variant="outline" className="h-9">
                      <label htmlFor="gifFile" className="cursor-pointer">Subir desde tu PC</label>
                    </Button>
                  </div>
                  {gifUrl.trim() && (
                    <div className="rounded-md border p-2 bg-gray-50">
                      <Image src={gifUrl.trim()} alt="Previsualización GIF" width={320} height={320} className="max-h-56 object-contain mx-auto w-auto h-auto" />
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <Button onClick={() => setGifOpen(false)} variant="outline">Cancelar</Button>
                  <Button
                    onClick={() => {
                      if (gifUrl.trim()) {
                        insertGifByUrl(gifUrl); setGifOpen(false); setGifUrl(""); if (gifObjectUrl) { try { URL.revokeObjectURL(gifObjectUrl) } catch {} } setGifObjectUrl(null)
                      }
                    }}
                    disabled={!gifUrl.trim()}
                  >
                    Insertar GIF
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Modal Video */}
            <Dialog open={videoOpen} onOpenChange={(open) => {
              setVideoOpen(open)
              if (!open) { setVideoUrl(""); setVideoFileName(""); setVideoControls(true); setVideoAutoplay(false); setVideoLoop(false) }
            }}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Insertar video</DialogTitle>
                  <DialogDescription>URL directa o YouTube/Vimeo.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="videoUrl" className="text-sm font-medium">URL del video</Label>
                    <Input
                      id="videoUrl"
                      placeholder="https://... (mp4, YouTube, Vimeo)"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && videoUrl.trim()) {
                          insertVideoByUrl(videoUrl, videoControls, videoAutoplay, videoLoop)
                          setVideoOpen(false); setVideoUrl(""); setVideoFileName(""); setVideoControls(true); setVideoAutoplay(false); setVideoLoop(false)
                        }
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      id="videoFile"
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null
                        if (f) {
                          const reader = new FileReader()
                          setVideoUploading(true); setVideoProgress(0)
                          reader.onloadstart = () => setVideoProgress(0)
                          reader.onprogress = (ev) => { if (ev.lengthComputable) setVideoProgress(Math.round((ev.loaded / ev.total) * 100)) }
                          reader.onload = (ev) => { const dataUrl = ev.target?.result as string; setVideoUrl(dataUrl); setVideoFileName(f.name); setVideoUploading(false); setVideoProgress(100) }
                          reader.onerror = () => { setVideoUploading(false); setVideoProgress(0) }
                          reader.readAsDataURL(f)
                        } else { setVideoUrl(""); setVideoFileName("") }
                      }}
                    />
                    <Button asChild variant="outline"><label htmlFor="videoFile" className="cursor-pointer">Seleccionar archivo</label></Button>
                    {videoFileName && <span className="text-sm text-gray-600 truncate max-w-[16rem]">{videoFileName}</span>}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2"><Checkbox id="vControls" checked={videoControls} onCheckedChange={(v) => setVideoControls(Boolean(v))} /><Label htmlFor="vControls">Controles</Label></div>
                    <div className="flex items-center gap-2"><Checkbox id="vAutoplay" checked={videoAutoplay} onCheckedChange={(v) => setVideoAutoplay(Boolean(v))} /><Label htmlFor="vAutoplay">Autoplay</Label></div>
                    <div className="flex items-center gap-2"><Checkbox id="vLoop" checked={videoLoop} onCheckedChange={(v) => setVideoLoop(Boolean(v))} /><Label htmlFor="vLoop">Loop</Label></div>
                  </div>
                  {videoUploading && (
                    <div className="rounded-md border p-4 bg-gray-50">
                      <div className="text-sm mb-2">Subiendo video… {videoProgress}%</div>
                      <div className="w-full h-2 bg-gray-200 rounded"><div className="h-2 bg-blue-600 rounded" style={{ width: `${videoProgress}%` }} /></div>
                    </div>
                  )}
                  {!videoUploading && videoUrl.trim() && (
                    <div className="rounded-md border p-2 bg-gray-50">
                      {/^https?:\/\/.+(youtube\.com|youtu\.be|vimeo\.com)/.test(videoUrl.trim()) ? (
                        <div style={{ position: "relative", paddingTop: "56.25%", width: "100%" }}>
                          <iframe
                            src={(() => {
                              try {
                                const u = new URL(videoUrl.trim())
                                if (u.hostname.includes("youtube.com")) { const id = u.searchParams.get("v"); return id ? `https://www.youtube.com/embed/${id}` : videoUrl.trim() }
                                if (u.hostname === "youtu.be") { const id = u.pathname.replace(/^\//, ""); return id ? `https://www.youtube.com/embed/${id}` : videoUrl.trim() }
                                if (u.hostname.includes("vimeo.com")) { const id = u.pathname.replace(/^\//, "").split("/")[0]; return id ? `https://player.vimeo.com/video/${id}` : videoUrl.trim() }
                              } catch {}
                              return videoUrl.trim()
                            })()}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0, display: "block" }}
                          />
                        </div>
                      ) : (
                        <video src={videoUrl.trim()} controls={videoControls} autoPlay={videoAutoplay} loop={videoLoop} style={{ width: "100%", height: "auto", display: "block" }}>
                          {(() => {
                            const url = videoUrl.trim()
                            let type = ""
                            if (url.startsWith("data:")) { const m = /^data:([^;]+)/.exec(url); type = m ? m[1] : "" }
                            else if (/\.mp4(\?|#|$)/i.test(url)) type = "video/mp4"
                            else if (/\.webm(\?|#|$)/i.test(url)) type = "video/webm"
                            else if (/\.(ogg|ogv)(\?|#|$)/i.test(url)) type = "video/ogg"
                            return type ? (<source src={url} type={type} />) : null
                          })()}
                        </video>
                      )}
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <Button onClick={() => setVideoOpen(false)} variant="outline">Cancelar</Button>
                  <Button
                    onClick={() => {
                      if (videoUrl.trim()) {
                        insertVideoByUrl(videoUrl, videoControls, videoAutoplay, videoLoop)
                        setVideoOpen(false); setVideoUrl(""); setVideoFileName(""); setVideoControls(true); setVideoAutoplay(false); setVideoLoop(false)
                      }
                    }}
                    disabled={!videoUrl.trim() || videoUploading}
                  >
                    Insertar video
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        )}

        {activeTab === "estilos" && (
          <div className="flex flex-wrap items-center gap-2">
            <Group title="Párrafo">
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setParagraph().setMark("textStyle", { fontSize: null }).unsetItalic().run()} className="text-xs h-8 px-2">
                Normal
              </Button>
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setHeading({ level: 1 }).run()} className="text-xs h-8 px-2">
                Título
              </Button>
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setParagraph().setMark("textStyle", { fontSize: "20px" }).setItalic().run()} className="text-xs h-8 px-2" disabled={!hasTextStyle}>
                Subtítulo
              </Button>
            </Group>

            <Group title="Presets">
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setColor("#dc2626").setMark("textStyle", { fontSize: "16px" }).run()} className="text-xs h-8 px-2 text-red-600" title="Alerta" disabled={!hasTextStyle}>
                <TbAlertTriangle className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setColor("#059669").setItalic().run()} className="text-xs h-8 px-2 text-green-600" title="Aprobado">
                <TbCircleCheck className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setColor("#d97706").setBold().run()} className="text-xs h-8 px-2 text-amber-600" title="Destacado">
                <RiBrush2Line className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setColor("#2563eb").setUnderline().run()} className="text-xs h-8 px-2 text-blue-600" title="Información">
                <RiUnderline className="h-4 w-4" />
              </Button>
            </Group>

            <Group title="Resaltado">
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setHighlight({ color: "#fef3c7" }).setBold().run()} className="text-xs h-8 px-2 bg-yellow-100" title="Idea">💡</Button>
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setHighlight({ color: "#dcfce7" }).setItalic().run()} className="text-xs h-8 px-2 bg-green-100" title="Nota">📝</Button>
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setHighlight({ color: "#fee2e2" }).run()} className="text-xs h-8 px-2 bg-red-100" title="Importante">🚨</Button>
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setHighlight({ color: "#e0e7ff" }).run()} className="text-xs h-8 px-2 bg-indigo-100" title="Pensamiento">💭</Button>
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setHighlight({ color: "#f0f9ff" }).run()} className="text-xs h-8 px-2 bg-sky-100" title="Información">ℹ️</Button>
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setHighlight({ color: "#fdf2f8" }).run()} className="text-xs h-8 px-2 bg-pink-100" title="Destacado">✨</Button>
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setHighlight({ color: "#fffbeb" }).run()} className="text-xs h-8 px-2 bg-amber-50" title="Advertencia">⚠️</Button>
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setHighlight({ color: "#ecfdf5" }).run()} className="text-xs h-8 px-2 bg-emerald-50" title="Éxito">✅</Button>
            </Group>

            <Group title="Combinados">
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setFontFamily("Georgia").setMark("textStyle", { fontSize: "18px" }).setColor("#374151").setItalic().run()} className="text-xs h-8 px-2" title="Cita elegante" disabled={!hasTextStyle || !hasFontFamily}>📜</Button>
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setFontFamily("Fira Code").setMark("textStyle", { fontSize: "14px" }).setColor("#1f2937").setHighlight({ color: "#f3f4f6" }).run()} className="text-xs h-8 px-2" title="Bloque de código" disabled={!hasTextStyle || !hasFontFamily}><TbCode className="h-4 w-4" /></Button>
              <Button variant="outline" size="sm" onClick={() => editor.chain().focus().setMark("textStyle", { fontSize: "20px" }).setBold().setColor("#1e40af").setTextAlign("center").run()} className="text-xs h-8 px-2" title="Encabezado centrado" disabled={!hasTextStyle}>🎯</Button>
            </Group>

            <Group title="Limpiar">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const c = editor.chain().focus()
                  c.clearNodes()
                  if (hasFontFamily) c.unsetFontFamily()
                  if (hasTextStyle) c.setMark("textStyle", { fontSize: null })
                  c.unsetColor().unsetHighlight().unsetBold().unsetItalic().unsetUnderline().unsetStrike().setTextAlign("left").run()
                }}
                className="h-8"
                title="Limpiar formato"
              >
                <RiEraserLine className="h-4 w-4 mr-2" /> Limpiar
              </Button>
            </Group>
          </div>
        )}
      </div>
    </div>
  )
}
