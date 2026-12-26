import { expect, test } from "bun:test"
import { DsnPath, parseSpectraDsn } from "lib/sexpr"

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
