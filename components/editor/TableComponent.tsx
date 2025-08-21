"use client"

import { useCallback, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { Table as TableIcon } from "lucide-react"

type TablePickerProps = {
  onInsertTable: (rows: number, cols: number) => void
  disabled?: boolean
}

export function TablePicker({ onInsertTable, disabled = false }: TablePickerProps) {
  const [tableSize, setTableSize] = useState<[number, number]>([3, 3])
  const [tablePickerOpen, setTablePickerOpen] = useState(false)
  const [mode, setMode] = useState<"insert" | "add-rows" | "add-cols">("insert")

  const insertTable = useCallback((rows: number, cols: number) => {
    onInsertTable(rows, cols)
    setTablePickerOpen(false)
  }, [onInsertTable])

  const TableGrid = useMemo(() => {
    const [rSel, cSel] = tableSize
    const ROWS = 8, COLS = 10
    return (
      <div className="p-3">
        <div className="text-xs text-gray-600 mb-2 text-center font-medium">
          {rSel}×{cSel} tabla
        </div>
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${COLS}, 18px)`}}>
          {Array.from({ length: ROWS*COLS }).map((_, i) => {
            const r = Math.floor(i / COLS) + 1
            const c = (i % COLS) + 1
            const active = r <= rSel && c <= cSel
            return (
              <div
                key={i}
                onMouseEnter={() => setTableSize([r, c])}
                onClick={() => {
                  if (mode === "insert") insertTable(r, c)
                  else if (mode === "add-rows") onInsertTable(r, 0)
                  else if (mode === "add-cols") onInsertTable(0, c)
                }}
                className={`h-4 w-4 border-2 cursor-pointer transition-all duration-150 ${
                  active 
                    ? "bg-blue-500 border-blue-600 shadow-sm" 
                    : "bg-white border-gray-300 hover:border-gray-400"
                }`}
                title={`Tabla ${r}×${c}`}
              />
            )
          })}
        </div>
        <div className="mt-3 text-xs text-gray-600">
          <div className="flex items-center justify-center gap-2">
            <Button size="sm" variant={mode === "insert" ? "default" : "outline"} className="h-7 px-2" onClick={() => setMode("insert")}>Insertar</Button>
            <Button size="sm" variant={mode === "add-rows" ? "default" : "outline"} className="h-7 px-2" onClick={() => setMode("add-rows")}>Agregar filas</Button>
            <Button size="sm" variant={mode === "add-cols" ? "default" : "outline"} className="h-7 px-2" onClick={() => setMode("add-cols")}>Agregar columnas</Button>
          </div>
          <Separator className="my-2" />
          <div className="text-center">
            {mode === "insert" && <>Haz clic para insertar una tabla de {rSel}×{cSel}</>}
            {mode === "add-rows" && <>Selecciona cuántas filas agregar a la tabla activa</>}
            {mode === "add-cols" && <>Selecciona cuántas columnas agregar a la tabla activa</>}
          </div>
        </div>
      </div>
    )
  }, [tableSize, mode, insertTable, onInsertTable])

  return (
    <Popover open={tablePickerOpen} onOpenChange={setTablePickerOpen}>
      <PopoverTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="h-9"
          disabled={disabled}
        >
          <TableIcon className="h-4 w-4 mr-2"/>
          Tabla
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 border-gray-300 shadow-lg">
        {TableGrid}
      </PopoverContent>
    </Popover>
  )
}

// Hook para usar en el editor
export function useTablePicker() {
  const [tableSize, setTableSize] = useState<[number, number]>([3, 3])
  const [tablePickerOpen, setTablePickerOpen] = useState(false)

  return {
    tableSize,
    setTableSize,
    tablePickerOpen,
    setTablePickerOpen
  }
}
