import InteractiveImage from "./components/InteractiveImage"
import { useState } from "react"
import type { SelectionContextType } from "./contexts/SelectionContext"
import { SelectionContext } from "./contexts/SelectionContext"

export default function App() {
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null)

  const value: SelectionContextType = {
    selectedShapeId,
    setSelectedShapeId,
  }

  return (
    <SelectionContext.Provider value={value}>
      <InteractiveImage />
      
      <div style={{ marginTop: "1rem" }}>
        Selected: {selectedShapeId ?? "none"}
      </div>
    </SelectionContext.Provider>
  )
}
