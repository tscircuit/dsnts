import { expect, test } from "bun:test"
import { parseSync } from "svgson"
import {
  DsnBoundary,
  DsnPolygon,
  DsnStructure,
  SpectraDsn,
  parseSpectraDsn,
} from "lib/sexpr"
import { generateSvgFromDsn } from "../../lib/svg/generateSvgFromDsn"

test("renders a parsed polygon as a closed board outline", async () => {
  const board = parseSpectraDsn(
    "(pcb demo (structure (boundary (polygon pcb 0 -10 5 30 5 10 25))))",
  )
  const output = generateSvgFromDsn(board, { padding: 2, strokeWidth: 3 })
  const svg = parseSync(output)
  const polygon = svg.children.find((node) => node.name === "polygon")
  expect(polygon?.attributes.points).toBe("-10,5 30,5 10,25")
  expect(polygon?.attributes["data-layer"]).toBe("pcb")
  expect(polygon?.attributes["stroke-width"]).toBe("3")
  expect(svg.attributes.viewBox).toBe("-12 3 44 24")
  await expect(output).toMatchSvgSnapshot(import.meta.path, "polygon")
})

test("keeps polygon aperture and skips incomplete vertex lists", () => {
  const board = new SpectraDsn({
    structure: new DsnStructure({
      boundary: new DsnBoundary({
        polygons: [
          new DsnPolygon({ coordinates: [0, 0, 2, 3] }),
          new DsnPolygon({ coordinates: [0, 0, 2, 3, 1, 4, 5] }),
          new DsnPolygon({ apertureWidth: 2, coordinates: [0, 0, 4, 0, 0, 4] }),
        ],
      }),
    }),
  })
  const svg = parseSync(generateSvgFromDsn(board))
  const polygons = svg.children.filter((node) => node.name === "polygon")
  expect(polygons).toHaveLength(1)
  expect(polygons[0]?.attributes["stroke-width"]).toBe("2")
})
