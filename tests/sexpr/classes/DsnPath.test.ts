import { DsnPath, SxClass } from "lib/sexpr"
import { expect, test } from "bun:test"

test("DsnPath round-trips a numeric-looking layer", () => {
  const path = new DsnPath({
    layer: "1",
    width: 5,
    coordinates: [10, 20, 30, 40],
  })
  expect(path.getString()).toBe("(path 1 5 10 20 30 40 )")

  const [parsed] = SxClass.parse(path.getString())
  expect(parsed).toBeInstanceOf(DsnPath)
  const parsedPath = parsed as DsnPath
  expect(parsedPath.layer).toBe("1")
  expect(parsedPath.width).toBe(5)
  expect(parsedPath.coordinates).toEqual([10, 20, 30, 40])
})

test("DsnPath keeps named layers and layerless paths intact", () => {
  const named = new DsnPath({
    layer: "signal",
    width: 10,
    coordinates: [0, 0, 100, 0],
  })
  const [parsedNamed] = SxClass.parse(named.getString())
  expect((parsedNamed as DsnPath).layer).toBe("signal")
  expect((parsedNamed as DsnPath).width).toBe(10)
  expect((parsedNamed as DsnPath).coordinates).toEqual([0, 0, 100, 0])

  const layerless = new DsnPath({ width: 5, coordinates: [10, 20, 30, 40] })
  expect(layerless.getString()).toBe("(path 5 10 20 30 40 )")
  const [parsedLayerless] = SxClass.parse(layerless.getString())
  expect((parsedLayerless as DsnPath).layer).toBeUndefined()
  expect((parsedLayerless as DsnPath).width).toBe(5)
  expect((parsedLayerless as DsnPath).coordinates).toEqual([10, 20, 30, 40])
})
