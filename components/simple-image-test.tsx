"use client"

import { useEditor, EditorContent } from "@tiptap/react"
import { Document } from "@tiptap/extension-document"
import { Paragraph } from "@tiptap/extension-paragraph"
import { Text } from "@tiptap/extension-text"
import Image from "@tiptap/extension-image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useState } from "react"

export function SimpleImageTest() {
  const [imageUrl, setImageUrl] = useState("")
  
  const editor = useEditor({
    extensions: [
      Document,
      Paragraph,
      Text,
      Image,
    ],
    content: "<p>Haz clic en 'Insertar Imagen' para probar...</p>",
    immediatelyRender: false,
  })

  const insertImage = () => {
    if (!editor || !imageUrl.trim()) return
    editor.chain().focus().setImage({ src: imageUrl.trim(), alt: "Test" }).run()
    setImageUrl("")
  }

  if (!editor) return null

  return (
    <div className="p-4 border rounded">
      <h3 className="mb-4 text-lg font-bold">Test Simple de Imagen</h3>
      
      <div className="flex gap-2 mb-4">
        <Input
          placeholder="https://picsum.photos/400/300"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") insertImage()
          }}
        />
        <Button onClick={insertImage} disabled={!imageUrl.trim()}>
          Insertar Imagen
        </Button>
      </div>

      <div className="border rounded p-4 min-h-[200px]">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
