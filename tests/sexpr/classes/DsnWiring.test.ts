import { expect, test } from "bun:test"
import { DsnPath, DsnWiringVia, parseSpectraDsn } from "lib/sexpr"

test("replacing wire paths drops the old paths and keeps metadata", () => {
  const board = parseSpectraDsn(`(pcb demo
    (wiring (wire (path top 5 0 1 2 3)
                  (path bottom 7 2 3 4 5)
                  (net GND) (type route))))`)
  const wire = board.wiring!.wires[0]!

  expect(wire.paths).toHaveLength(2)
  expect(wire.otherChildren.map((c) => c.token)).toEqual(["net", "type"])
  const copy = wire.paths
  copy.pop()
  expect(wire.paths).toHaveLength(2)

  wire.paths = [
    new DsnPath({ layer: "top", width: 8, coordinates: [0, 0, 6, 3] }),
  ]
  const updated = parseSpectraDsn(board.getString()).wiring!.wires[0]!
  expect(updated.paths).toHaveLength(1)
  expect(updated.paths[0]!.getString()).toBe(wire.paths[0]!.getString())
  expect(updated.otherChildren.map((child) => child.getString())).toEqual(
    wire.otherChildren.map((child) => child.getString()),
  )
})

test("wiring units round-trip independently of the board unit", () => {
  const board = parseSpectraDsn("(pcb demo (unit mil) (wiring (unit mm)))")
  const parsed = parseSpectraDsn(board.getString())

  expect(parsed.unit).toBe("mil")
  expect(parsed.wiring?.unit?.value).toBe("mm")
  expect(parsed.wiring?.otherChildren).toHaveLength(0)
})

test("wiring resolution stays local to the wiring section", () => {
  const board = parseSpectraDsn(`(pcb demo
    (resolution mm 1000)
    (wiring (resolution mil 100)))`)
  const parsed = parseSpectraDsn(board.getString())

  expect(parsed.resolution?.unit).toBe("mm")
  expect(parsed.resolution?.value).toBe(1000)
  expect(parsed.wiring?.resolution?.unit).toBe("mil")
  expect(parsed.wiring?.resolution?.value).toBe(100)
  expect(parsed.wiring?.otherChildren).toHaveLength(0)
})

test("placed vias keep coordinates, net and type on round trip", () => {
  const board = parseSpectraDsn(`(pcb demo
    (structure (via "Std Via" "Micro Via"))
    (wiring
      (via "Std Via" 0 -20.25 (net "Net-(C3-Pad1)") (type protect))
      (via 7 5 9 (net 0) (type route))))`)

  for (const pcb of [board, parseSpectraDsn(board.getString())]) {
    expect(pcb.structure!.vias[0]!.padstackNames).toEqual([
      "Std Via",
      "Micro Via",
    ])
    const wiring = pcb.wiring!
    expect(wiring.otherChildren).toHaveLength(0)
    expect(wiring.vias).toHaveLength(2)
    for (const via of wiring.vias) {
      expect(via).toBeInstanceOf(DsnWiringVia)
      expect(via.getChildren().map((c) => c.token)).toEqual(["net", "type"])
    }
    expect(wiring.vias[0]!.getString()).toContain('"Std Via" 0 -20.25')
    expect(wiring.vias[0]!.getString()).toContain('(net "Net-(C3-Pad1)"')
    expect(wiring.vias[0]!.getString()).toContain("(type protect)")
    expect(wiring.vias[1]!.getString()).toContain('"7" 5 9')
    expect(wiring.vias[1]!.getString()).toContain('(net "0"')
  }
})

test("removing placed vias preserves declared vias and wires", () => {
  const board = parseSpectraDsn(`(pcb demo (structure (via via0))
    (wiring (via via0 3 4) (wire (path top 1 0 0 3 4))))`)
  board.wiring!.vias = []

  const updated = parseSpectraDsn(board.getString())
  expect(updated.wiring!.getChildren().map((c) => c.token)).toEqual(["wire"])
  expect(updated.structure!.vias[0]!.padstackNames).toEqual(["via0"])
})

test("via coordinate edits preserve complete pairs and padstack IDs", () => {
  const via = new DsnWiringVia({
    padstackId: "007",
    coordinates: [1, 2, 3, 4],
  })
  const input = [0, -1, 5, 6]
  via.coordinates = input
  input.pop()
  via.coordinates.pop()
  const board = parseSpectraDsn(`(pcb demo (wiring ${via.getString()}))`)
  const placed = board.wiring!.vias[0]!
  if (!(placed instanceof DsnWiringVia)) throw new Error("Expected wiring via")
  expect(placed.padstackId).toBe("007")
  expect(placed.coordinates).toEqual([0, -1, 5, 6])
  expect(() => parseSpectraDsn("(pcb demo (wiring (via via0 5)))")).toThrow(
    /coordinate pairs/,
  )
})

test("a via edit survives a full board save with a KiCad parser header", () => {
  const board = parseSpectraDsn(`(pcb demo
    (parser (string_quote ") (space_in_quoted_tokens on)
            (host_cad "KiCad's Pcbnew") (host_version "9.0.0"))
    (wiring (via "Std Via" 0 1 (net GND) (type protect))))`)
  const via = board.wiring!.vias[0]!
  if (!(via instanceof DsnWiringVia)) throw new Error("Expected a placement")
  via.coordinates = [12, -8.5]
  const saved = parseSpectraDsn(board.getString())
  expect(saved.parser).toBe("KiCad's Pcbnew")
  expect(saved.parserSection?.hostVersion?.version).toBe("9.0.0")
  expect(saved.wiring!.vias[0]!.getString()).toBe(via.getString())
})
