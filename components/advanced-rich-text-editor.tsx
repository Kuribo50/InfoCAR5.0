"use client"

import { useMemo } from "react"
import { useEditor, EditorContent } from "@tiptap/react"

import { Document } from "@tiptap/extension-document"
import { Paragraph } from "@tiptap/extension-paragraph"
import { Text } from "@tiptap/extension-text"
import { Bold } from "@tiptap/extension-bold"
import { Italic } from "@tiptap/extension-italic"
import { Strike } from "@tiptap/extension-strike"
import { Code } from "@tiptap/extension-code"
import { CodeBlock } from "@tiptap/extension-code-block"
import { Blockquote } from "@tiptap/extension-blockquote"
import { HardBreak } from "@tiptap/extension-hard-break"
import { Heading } from "@tiptap/extension-heading"
import { HorizontalRule } from "@tiptap/extension-horizontal-rule"
import { BulletList } from "@tiptap/extension-bullet-list"
import { OrderedList } from "@tiptap/extension-ordered-list"
import { ListItem } from "@tiptap/extension-list-item"

import TextAlign from "@tiptap/extension-text-align"
import Underline from "@tiptap/extension-underline"
import Link from "@tiptap/extension-link"
import Highlight from "@tiptap/extension-highlight"
import Color from "@tiptap/extension-color"
import FontFamily from "@tiptap/extension-font-family"
import { TextStyle } from "@tiptap/extension-text-style"
import type { AnyExtension } from "@tiptap/core"

import { Table } from "@tiptap/extension-table"
import { TableRow } from "@tiptap/extension-table-row"
import { TableHeader } from "@tiptap/extension-table-header"
import { TableCell } from "@tiptap/extension-table-cell"
import Dropcursor from "@tiptap/extension-dropcursor"
import Gapcursor from "@tiptap/extension-gapcursor"

import { RibbonToolbar, DraggableImage, PollNode } from "@/components/editor"
import { Video } from "@/src/extensions/Video"
import { FontSize } from "@/src/extensions/font-size"
import DragHandle from "@tiptap/extension-drag-handle"

import "@/styles/rich-text-editor.css"
import "@/styles/video-node.css"

//

export interface AdvancedRichTextEditorProps {
  content: string
  onChange: (html: string) => void
  placeholder?: string
}

export const AdvancedRichTextEditor = ({
  content,
  onChange,
  placeholder = "Comienza a escribir tu contenido aquí…",
}: AdvancedRichTextEditorProps) => {
  const extensions = useMemo<AnyExtension[]>(
    () => [
      // StarterKit sin Image
      Document as unknown as AnyExtension,
      Paragraph as unknown as AnyExtension,
      Text as unknown as AnyExtension,
      Bold as unknown as AnyExtension,
      Italic as unknown as AnyExtension,
      Strike as unknown as AnyExtension,
      Code as unknown as AnyExtension,
      CodeBlock as unknown as AnyExtension,
      Blockquote as unknown as AnyExtension,
      HardBreak as unknown as AnyExtension,
      Heading as unknown as AnyExtension,
      HorizontalRule as unknown as AnyExtension,
      BulletList.configure({ keepMarks: true }) as unknown as AnyExtension,
      OrderedList.configure({ keepMarks: true }) as unknown as AnyExtension,
      ListItem as unknown as AnyExtension,


      TextAlign.configure({ types: ["heading", "paragraph"] }) as unknown as AnyExtension,
      Underline as unknown as AnyExtension,
      Link.configure({ openOnClick: false, autolink: true, linkOnPaste: true }) as unknown as AnyExtension,
      Highlight as unknown as AnyExtension,
      Color as unknown as AnyExtension,
      FontFamily as unknown as AnyExtension,

      TextStyle as unknown as AnyExtension,
      FontSize as unknown as AnyExtension,

      Table.configure({ resizable: true }) as unknown as AnyExtension,
      TableRow as unknown as AnyExtension,
      TableHeader as unknown as AnyExtension,
      TableCell as unknown as AnyExtension,
      Dropcursor as unknown as AnyExtension,
      Gapcursor as unknown as AnyExtension,

      DragHandle.configure({
        render: () => {
          const el = document.createElement("div")
          el.className = "drag-handle"
          const icon = document.createElement("div")
          icon.className = "drag-handle-icon"
          icon.innerHTML = "⋮⋮"
          el.appendChild(icon)
          return el
        },
      }) as unknown as AnyExtension,

      // Nodos personalizados
      DraggableImage as unknown as AnyExtension,
      PollNode as unknown as AnyExtension,
      Video as unknown as AnyExtension,
    ],
    []
  )

  const editor = useEditor({
    extensions,
    content: content || "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        // Usa la clase que estilizas en tu CSS
        class: "ProseMirror",
        "data-placeholder": placeholder,
      },
      // Evita roces raros en móviles al arrastrar
      handleDOMEvents: { touchmove: () => false },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  })

  // Helpers de tamaño de fuente
  const getCurrentFontPx = () => {
    const raw = (editor?.getAttributes("textStyle")?.fontSize as string) || "16px"
    const n = parseFloat(raw)
    return Number.isFinite(n) ? n : 16
  }
  const setFontPx = (px: number) => editor?.chain().focus().setFontSize(`${px}px`).run()
  const increaseFontSize = () => setFontPx(Math.min(72, getCurrentFontPx() + 1))
  const decreaseFontSize = () => setFontPx(Math.max(10, getCurrentFontPx() - 1))

  // Imágenes (DraggableImage)
  const handleInsertImages = (files: File[]) => {
    if (!editor || !files?.length) return
    for (const f of files) {
      const url = URL.createObjectURL(f)
      // Insertar directamente con comando setImage primero
      const ok = editor.chain().focus().setImage({ src: url, alt: f.name }).run()
      if (!ok) {
        // Fallback: mover cursor al final e intentar de nuevo
        editor.commands.setTextSelection(editor.state.doc.content.size)
        editor.chain().focus().setImage({ src: url, alt: f.name }).run()
      }
    }
  }

  // Encuesta
  const handleAddPoll = () => editor?.chain().focus().insertContent({ type: "poll" }).run()


  if (!editor) return null

  return (
      <div className="w-full border-gray-200 rounded-md overflow-hidden bg-white shadow-sm">
      <RibbonToolbar
        editor={editor}
        onInsertImages={handleInsertImages}
        onAddPoll={handleAddPoll}
        increaseFontSize={increaseFontSize}
        decreaseFontSize={decreaseFontSize}
      />


      <div className="rich-text-editor">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
