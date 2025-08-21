import { Extension } from "@tiptap/core"

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    fontSize: {
      /**
       * Cambia el tamaño de fuente actual usando textStyle.
       * @example setFontSize("18px")
       */
      setFontSize: (size: string | null) => ReturnType
    }
  }
}

export const FontSize = Extension.create({
  name: "fontSize",

  addGlobalAttributes() {
    return [
      {
        types: ["textStyle"],
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (el) => (el as HTMLElement).style.fontSize || null,
            renderHTML: (attrs) =>
              attrs.fontSize ? { style: `font-size: ${attrs.fontSize}` } : {},
          },
        },
      },
    ]
  },

  addCommands() {
    return {
      setFontSize:
        (size) =>
        ({ chain }) => {
          if (size === null) {
            return chain().unsetMark("textStyle").run()
          }
          return chain().setMark("textStyle", { fontSize: size }).run()
        },
    }
  },
})

export default FontSize
