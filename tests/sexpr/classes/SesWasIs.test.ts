import { expect, test } from "bun:test"
import { DsnPins, SesPins, parseSpectraDsn, parseSpectraSes } from "lib/sexpr"

test("was_is preserves the direction and order of pin swaps on save", () => {
  const session = parseSpectraSes(`(session board
    (was_is (pins U1-2 U2-5) (pins U2-5 U3-7) (pins U3-7 U1-2))
    (routes (resolution mil 1000))
  )`)

  for (const parsed of [session, parseSpectraSes(session.getString())]) {
    const swaps = parsed.wasIs!.getChildren()
    expect(swaps).toHaveLength(3)
    for (const swap of swaps) expect(swap).toBeInstanceOf(SesPins)
    expect(swaps.map((swap) => (swap as SesPins).pinRefs)).toEqual([
      ["U1-2", "U2-5"],
      ["U2-5", "U3-7"],
      ["U3-7", "U1-2"],
    ])
    expect(parsed.routes?.resolution?.value).toBe(1000)
  }
})

test("net pin lists still allow more than two pins", () => {
  const board = parseSpectraDsn(
    "(pcb demo (network (net GND (pins A-1 B-2 C-3))))",
  )
  const pins = board.network!.nets[0]!.getChildren()[0]
  expect(pins).toBeInstanceOf(DsnPins)
  expect(pins).not.toBeInstanceOf(SesPins)
  expect(pins?.getString()).toBe("(pins A-1 B-2 C-3)")
})

test("editing a mapping affects only that pair", () => {
  const session = parseSpectraSes(
    "(session board (was_is (pins J1-D+ J2-D+) (pins J1-D- J2-D-)))",
  )
  const first = session.wasIs!.getChildren()[0]
  if (!(first instanceof SesPins)) throw new Error("Missing pin mapping")
  first.pinRefs = ["J1-D+", "J3-D+"]

  const saved = parseSpectraSes(session.getString())
  expect(saved.wasIs!.getChildren().map((pair) => pair.getString())).toEqual([
    "(pins J1-D+ J3-D+)",
    "(pins J1-D- J2-D-)",
  ])
})

test("pins are not valid directly under session", () => {
  expect(() => parseSpectraSes("(session board (pins U1-1 U2-1))")).toThrow(
    /not registered for parent "session"/,
  )
})

test("a pin swap cannot silently lose a reference", () => {
  for (const pins of ["", "U1-1", "U1-1 U2-2 U3-3", "U1-1 (invalid)"]) {
    expect(() =>
      parseSpectraSes(`(session board (was_is (pins ${pins})))`),
    ).toThrow(/two pin references/)
  }
})

test("quoted component and pin names remain paired across a save", () => {
  const input = '(session board (was_is (pins "Header A"-"D+" "J2"-"01")))'
  const parsed = parseSpectraSes(input)
  const saved = parseSpectraSes(parsed.getString())
  expect(saved.wasIs!.getChildren()[0]?.getString()).toBe(
    '(pins "Header A"-"D+" "J2"-"01")',
  )
})

test("a quoted reference containing spaces remains a single reference", () => {
  const input = '(session board (was_is (pins "Header A-1" J2-1)))'
  const saved = parseSpectraSes(parseSpectraSes(input).getString())
  expect(saved.wasIs!.getChildren()[0]?.getString()).toBe(
    '(pins "Header A-1" J2-1)',
  )
})

test("a quoted pin on an unquoted component stays attached to its component", () => {
  // X14-"D-" is the spelling used by the Issue145 smoothieboard fixture.
  for (const pins of [
    'R9-1 X14-"D-"',
    'X14-"D-" R9-1',
    'J1-"D+" J2-"D-"',
    'J1-"01" "Header A"-"D+"',
    'U1-D- J2-"Pin 2"',
  ]) {
    const input = parseSpectraSes(`(session board (was_is (pins ${pins})))`)
    for (const session of [input, parseSpectraSes(input.getString())]) {
      const pair = session.wasIs!.getChildren()[0]
      if (!(pair instanceof SesPins)) throw new Error("Missing pin mapping")
      expect(pair.pinRefs).toHaveLength(2)
      expect(pair.getString()).toBe(`(pins ${pins})`)
    }
  }
})

test("bare pin names ending in minus do not consume the next reference", () => {
  const input = "(session board (was_is (pins J1-D- J2-D-)))"
  const session = parseSpectraSes(input)
  expect(session.wasIs!.getChildren()[0]?.getString()).toBe(
    "(pins J1-D- J2-D-)",
  )
  expect(() =>
    parseSpectraSes("(session board (was_is (pins J1-D- J2-D- J3-D-)))"),
  ).toThrow(/two pin references/)
})
