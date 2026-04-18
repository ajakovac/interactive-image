import { createContext, useContext } from "react"

export type SelectionContextType = {
  selectedShapeId: string | null
  setSelectedShapeId: (id: string | null) => void
}

// create context (initially undefined)
export const SelectionContext = createContext<SelectionContextType | undefined>(undefined)

// helper hook (recommended)
export function useSelection() {
  const ctx = useContext(SelectionContext)
  if (!ctx) {
    throw new Error("useSelection must be used inside SelectionProvider")
  }
  return ctx
}