import { useEffect, useState, type RefObject } from "react"

type ViewPort = {
  x: number
  y: number
  scale: number
}

export function useViewport(ref: RefObject<HTMLDivElement | null>) {
  const [viewport, setViewport] = useState<ViewPort>({
    x: 0,
    y: 0,
    scale: 1,
  })
  const [isPanning, setIsPanning] = useState(false)
  const [lastPointer, setLastPointer] = useState<{ x: number; y: number } | null>(null)

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!e.shiftKey) return
    setIsPanning(true)
    setLastPointer({ x: e.clientX, y: e.clientY })
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isPanning || !lastPointer) return

    const dx = e.clientX - lastPointer.x
    const dy = e.clientY - lastPointer.y

    setViewport((prev) => ({
      ...prev,
      x: prev.x + dx,
      y: prev.y + dy,
    }))

    setLastPointer({ x: e.clientX, y: e.clientY })
  }

  function handlePointerUp() {
    setIsPanning(false)
    setLastPointer(null)
  }

  useEffect(() => {
    const el = ref.current
    if (!el) return

    function onWheel(e: WheelEvent) {
      e.preventDefault()

      const rect = el!.getBoundingClientRect()
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top

      //const zoomFactor = 1.1
      //const factor = e.deltaY < 0 ? zoomFactor : 1 / zoomFactor
      const factor = Math.exp(-e.deltaY * 0.001)

      setViewport((prev) => {
        const newScale = Math.min(5, Math.max(0.2, prev.scale * factor))
        const newX = mouseX - (mouseX - prev.x) * (newScale / prev.scale)
        const newY = mouseY - (mouseY - prev.y) * (newScale / prev.scale)

        return {
          x: newX,
          y: newY,
          scale: newScale,
        }
      })
    }

    el.addEventListener("wheel", onWheel, { passive: false })

    return () => {
      el.removeEventListener("wheel", onWheel)
    }
  }, [ref])

  return {
    viewport,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  }
}