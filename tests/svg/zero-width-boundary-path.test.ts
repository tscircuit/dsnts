import { expect, test } from "bun:test"
import { parseSync } from "svgson"
import { DsnBoundary } from "../../lib/sexpr/classes/DsnBoundary"
import { DsnPath } from "../../lib/sexpr/classes/DsnPath"
import { DsnStructure } from "../../lib/sexpr/classes/DsnStructure"
import { SpectraDsn } from "../../lib/sexpr/classes/SpectraDsn"
import { generateSvgFromDsn } from "../../lib/svg/generateSvgFromDsn"

test("renders zero-aperture DSN boundary paths with visible fallback stroke width", () => {
  const dsn = new SpectraDsn({
    designName: "ZeroApertureBoundary",
    structure: new DsnStructure({
      boundary: new DsnBoundary({
        paths: [
          new DsnPath({
            layer: "pcb",
            width: 0,
            coordinates: [0, 0, 50, 0, 50, 30, 0, 30, 0, 0],
          }),
        ],
      }),
    }),
  })

  const defaultSvg = parseSync(generateSvgFromDsn(dsn))
  const defaultPolyline = defaultSvg.children.find(
    (child) => child.name === "polyline",
  )
  expect(defaultPolyline?.attributes["stroke-width"]).toBe("1")

  const customSvg = parseSync(generateSvgFromDsn(dsn, { strokeWidth: 2.5 }))
  const customPolyline = customSvg.children.find(
    (child) => child.name === "polyline",
  )
  expect(customPolyline?.attributes["stroke-width"]).toBe("2.5")
})
