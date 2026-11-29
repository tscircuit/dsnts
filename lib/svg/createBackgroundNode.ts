import type { SvgChildNode, ViewBox } from "./types"

export const createBackgroundNode = (
  viewBox: ViewBox,
  backgroundColor: string,
): SvgChildNode => ({
  name: "rect",
  type: "element",
  value: "",
  attributes: {
    x: String(viewBox.x),
    y: String(viewBox.y),
    width: String(viewBox.width),
    height: String(viewBox.height),
    fill: backgroundColor,
  },
  children: [],
})
