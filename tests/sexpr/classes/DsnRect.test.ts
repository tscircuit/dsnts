import { DsnRect, SxClass } from "lib/sexpr"
import { expect, test } from "bun:test"

test("DsnRect round-trips a numeric-looking layer", () => {
  const rect = new DsnRect({ layer: "1", x1: 10, y1: 20, x2: 30, y2: 40 })
  expect(rect.getString()).toBe("(rect 1 10 20 30 40 )")

  const [parsed] = SxClass.parse(rect.getString())
  expect(parsed).toBeInstanceOf(DsnRect)
  const parsedRect = parsed as DsnRect
  expect(parsedRect.layer).toBe("1")
  expect(parsedRect.x1).toBe(10)
  expect(parsedRect.y1).toBe(20)
  expect(parsedRect.x2).toBe(30)
  expect(parsedRect.y2).toBe(40)
})

test("DsnRect keeps named layers and layerless rectangles intact", () => {
  const named = new DsnRect({ layer: "signal", x1: 0, y1: 0, x2: 100, y2: 50 })
  const [parsedNamed] = SxClass.parse(named.getString())
  expect((parsedNamed as DsnRect).layer).toBe("signal")
  expect((parsedNamed as DsnRect).x1).toBe(0)
  expect((parsedNamed as DsnRect).y1).toBe(0)
  expect((parsedNamed as DsnRect).x2).toBe(100)
  expect((parsedNamed as DsnRect).y2).toBe(50)

  const layerless = new DsnRect({ x1: 10, y1: 20, x2: 30, y2: 40 })
  expect(layerless.getString()).toBe("(rect 10 20 30 40 )")
  const [parsedLayerless] = SxClass.parse(layerless.getString())
  expect((parsedLayerless as DsnRect).layer).toBeUndefined()
  expect((parsedLayerless as DsnRect).x1).toBe(10)
  expect((parsedLayerless as DsnRect).y1).toBe(20)
  expect((parsedLayerless as DsnRect).x2).toBe(30)
  expect((parsedLayerless as DsnRect).y2).toBe(40)

  const [quotedLayer] = SxClass.parse('(rect "1" 10 20 30 40)')
  expect((quotedLayer as DsnRect).layer).toBe("1")
  expect((quotedLayer as DsnRect).x1).toBe(10)
  expect((quotedLayer as DsnRect).y2).toBe(40)
})
