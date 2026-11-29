import type { BoundaryShape, GenerateSvgOptions, SvgChildNode } from "./types"

export { createBackgroundNode } from "./createBackgroundNode"

const DEFAULT_STROKE = "#111827"
const DEFAULT_STROKE_WIDTH = 1

export const shapesToSvgNodes = (
  shapes: BoundaryShape[],
  options: GenerateSvgOptions,
): SvgChildNode[] => {
  const strokeColor = options.strokeColor ?? DEFAULT_STROKE
  const fallbackStrokeWidth = options.strokeWidth ?? DEFAULT_STROKE_WIDTH

  return shapes.map((shape): SvgChildNode => {
    if (shape.kind === "rect") {
      const x = Math.min(shape.x1, shape.x2)
      const y = Math.min(shape.y1, shape.y2)
      const width = Math.abs(shape.x2 - shape.x1)
      const height = Math.abs(shape.y2 - shape.y1)
      return {
        name: "rect",
        type: "element",
        value: "",
        attributes: {
          x: String(x),
          y: String(y),
          width: String(width),
          height: String(height),
          fill: "none",
          stroke: strokeColor,
          "stroke-width": String(fallbackStrokeWidth),
          ...(shape.layer ? { "data-layer": shape.layer } : {}),
        },
        children: [],
      }
    }

    const strokeWidth =
      shape.width !== undefined && shape.width > 0
        ? shape.width
        : fallbackStrokeWidth
    const points = shape.points
      .map((point) => `${point.x},${point.y}`)
      .join(" ")
    return {
      name: "polyline",
      type: "element",
      value: "",
      attributes: {
        fill: "none",
        stroke: strokeColor,
        "stroke-width": String(strokeWidth),
        points,
        ...(shape.layer ? { "data-layer": shape.layer } : {}),
      },
      children: [],
    }
  })
}
