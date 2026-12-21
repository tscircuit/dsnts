import { describe, expect, test } from "bun:test"
import { SxClass } from "lib/sexpr/base-classes/SxClass"
import { DsnClass } from "lib/sexpr/classes/DsnClass"
import { DsnPlane } from "lib/sexpr/classes/DsnPlane"
import { DsnPolygon } from "lib/sexpr/classes/DsnPolygon"
import { DsnRule } from "lib/sexpr/classes/DsnRule"
import { parseSpectraDsn } from "lib/sexpr"

describe("DsnPolygon numeric and special-character layer round-trips", () => {
  test("parses bare numeric layer without shifting apertureWidth or coordinates", () => {
    const [parsed] = SxClass.parse("(polygon 1 0 10 20 30 40 50 60)")
    expect(parsed).toBeInstanceOf(DsnPolygon)
    const polygon = parsed as DsnPolygon
    expect(polygon.layer).toBe("1")
    expect(polygon.apertureWidth).toBe(0)
    expect(polygon.coordinates).toEqual([10, 20, 30, 40, 50, 60])
  })

  test("round-trips numeric and space-containing layer names through getString()", () => {
    for (const layer of ["1", "0", "In1 Cu"]) {
      const original = new DsnPolygon({
        layer,
        apertureWidth: 0,
        coordinates: [10, 20, 30, 40, 50, 60],
      })
      const [reparsed] = SxClass.parse(original.getString())
      expect(reparsed).toBeInstanceOf(DsnPolygon)
      const polygon = reparsed as DsnPolygon
      expect(polygon.layer).toBe(layer)
      expect(polygon.apertureWidth).toBe(0)
      expect(polygon.coordinates).toEqual([10, 20, 30, 40, 50, 60])
    }
  })
})

describe("DsnPlane netName parsing and quoting", () => {
  test("parses numeric net names and round-trips special KiCad net names", () => {
    const dsn = parseSpectraDsn(`(pcb "board.dsn"
      (structure
        (plane 0 (polygon F.Cu 0 0 0 100 0 100 100 0 100))
      )
    )`)
    const plane = dsn.structure?.otherChildren.find(
      (child): child is DsnPlane => child instanceof DsnPlane,
    )
    expect(plane).toBeDefined()
    expect(plane?.netName).toBe("0")
    expect(plane?.polygon?.coordinates).toEqual([
      0, 0, 100, 0, 100, 100, 0, 100,
    ])

    for (const netName of ["Net-(R1-Pad1)", "GND Analog", "0"]) {
      const built = new DsnPlane({
        netName,
        polygon: new DsnPolygon({
          layer: "F.Cu",
          apertureWidth: 0,
          coordinates: [0, 0, 10, 0, 10, 10, 0, 10],
        }),
      })
      const wrapped = `(pcb "board.dsn"\n  (structure\n    ${built.getString()}\n  )\n)`
      const reparsedDsn = parseSpectraDsn(wrapped)
      const reparsedPlane = reparsedDsn.structure?.otherChildren.find(
        (child): child is DsnPlane => child instanceof DsnPlane,
      )
      expect(reparsedPlane?.netName).toBe(netName)
      expect(reparsedPlane?.polygon?.layer).toBe("F.Cu")
    }
  })
})

describe("DsnClass rule routing and numeric names", () => {
  test("populates typed rules array and preserves numeric class and net names", () => {
    const dsn = parseSpectraDsn(`(pcb "board.dsn"
      (network
        (class "POWER" "VCC" 0
          (rule (width 250) (clear 100))
        )
        (class 1 2 3)
      )
    )`)
    const classes = dsn.network?.classes ?? []
    expect(classes).toHaveLength(2)

    const powerClass = classes[0] as DsnClass
    expect(powerClass.className).toBe("POWER")
    expect(powerClass.netNames).toEqual(["VCC", "0"])
    expect(powerClass.rules).toHaveLength(1)
    expect(powerClass.rules[0]).toBeInstanceOf(DsnRule)
    expect(powerClass.otherChildren).toHaveLength(0)

    const numericClass = classes[1] as DsnClass
    expect(numericClass.className).toBe("1")
    expect(numericClass.netNames).toEqual(["2", "3"])
  })
})
