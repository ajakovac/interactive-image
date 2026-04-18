import { useRef, useState } from "react"
import { useSelection } from "../contexts/SelectionContext"
import { useViewport } from "../hooks/useViewportTransform"

type CircleShape = {
  id: string
  type: "circle"
  cx: number
  cy: number
  r: number
  stroke?: string
  strokeWidth?: number
  fill?: string
}

type RectShape = {
  id: string
  type: "rect"
  x: number
  y: number
  width: number
  height: number
  stroke?: string
  strokeWidth?: number
  fill?: string
}

type LineShape = {
  id: string
  type: "line"
  x1: number
  y1: number
  x2: number
  y2: number
  stroke?: string
  strokeWidth?: number
}

type Shape = CircleShape | RectShape | LineShape

type CommonSvgShapeProps = {
  stroke: string
  strokeWidth: number
  opacity: number
  onClick: (e: React.MouseEvent<SVGElement>) => void
  style: React.CSSProperties
}

type InteractiveImageProps = {
  imageUrl?: string
  width?: number
  height?: number
  shapes?: Shape[]
  selectedShapeId?: string | null
  onSelectedShapeChange?: (id: string | null) => void
}

const defaultShapes: Shape[] = [
  {
    id: "c1",
    type: "circle",
    cx: 0,
    cy: 0,
    r: 24,
    stroke: "#d32f2f",
    strokeWidth: 3,
    fill: "rgba(211, 47, 47, 0.20)",
  },
  {
    id: "c2",
    type: "circle",
    cx: 180,
    cy: 130,
    r: 24,
    stroke: "#d32f2f",
    strokeWidth: 3,
    fill: "rgba(211, 47, 47, 0.20)",
  },
  {
    id: "r1",
    type: "rect",
    x: 320,
    y: 180,
    width: 180,
    height: 110,
    stroke: "#1976d2",
    strokeWidth: 3,
    fill: "rgba(25, 118, 210, 0.18)",
  },
  {
    id: "l1",
    type: "line",
    x1: 80,
    y1: 80,
    x2: 540,
    y2: 320,
    stroke: "#388e3c",
    strokeWidth: 4,
  },
]

function buildCommonShapeProps(
  shape: Shape,
  selected: boolean,
  onSelect?: (id: string) => void
): CommonSvgShapeProps {
  const highlightStrokeWidth = (shape.strokeWidth ?? 2) + 2
  const selectedStroke = "#ff9800"

  return {
    stroke: selected ? selectedStroke : (shape.stroke ?? "black"),
    strokeWidth: selected ? highlightStrokeWidth : (shape.strokeWidth ?? 2),
    opacity: selected ? 1 : 0.85,
    onClick: (e) => {
      e.stopPropagation()
      onSelect?.(shape.id)
    },
    style: { cursor: "pointer", pointerEvents: "all" },
  }
}

function showShape(
  shape: Shape,
  selected: boolean,
  onSelect?: (id: string) => void
) {
  const common = buildCommonShapeProps(shape, selected, onSelect)

  switch (shape.type) {
    case "circle":
      return (
        <circle
          key={shape.id}
          {...common}
          cx={shape.cx}
          cy={shape.cy}
          r={shape.r}
          fill={shape.fill ?? "transparent"}
        />
      )

    case "rect":
      return (
        <rect
          key={shape.id}
          {...common}
          x={shape.x}
          y={shape.y}
          width={shape.width}
          height={shape.height}
          fill={shape.fill ?? "transparent"}
        />
      )

    case "line":
      return (
        <line
          key={shape.id}
          {...common}
          x1={shape.x1}
          y1={shape.y1}
          x2={shape.x2}
          y2={shape.y2}
        />
      )

    default:
      return null
  }
}

const defaultImageUrl: string = "http://localhost:8000/layout";

export default function InteractiveImage({
  imageUrl = defaultImageUrl,
  width = 1000,
  height = 700,
  shapes = defaultShapes,
}: InteractiveImageProps) {
  const { selectedShapeId, setSelectedShapeId } = useSelection()
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null)

  const viewportRef = useRef<HTMLDivElement | null>(null)

  const { viewport, handlePointerDown, handlePointerMove, handlePointerUp } = useViewport(viewportRef)

  return (
    <div
      ref={viewportRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      style={{
        width,
        height,
        position: "relative",
        overflow: "hidden",
        border: "1px solid #ccc",
        background: "#f5f5f5",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.scale})`,
          transformOrigin: "top left",
        }}
      >
        <img
          src={imageUrl}
          alt="Background"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            userSelect: "none",
            pointerEvents: "none",
          }}
          onLoad={(e) => {
            const img = e.currentTarget
            setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight })
          }}

        />

        {naturalSize &&
          <svg
            viewBox={`0 0 ${naturalSize.width} ${naturalSize.height}`}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
            }}
            onClick={() => setSelectedShapeId(null)}
          >
            {shapes.map((shape) => showShape(
              shape, shape.id === selectedShapeId,
              (id) => setSelectedShapeId(id)))}
          </svg>
        }
      </div>
    </div>
  )
}