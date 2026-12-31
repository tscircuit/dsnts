import { DsnPolygon, SxClass } from "lib/sexpr"
import { expect, test } from "bun:test"

test("DsnPolygon round-trips a numeric-looking layer", () => {
  const polygon = new DsnPolygon({
    layer: "1",
    apertureWidth: 5,
    coordinates: [10, 20, 30, 40, 50, 60],
  })
  expect(polygon.getString()).toBe("(polygon 1 5 10 20 30 40 50 60 )")

  const [parsed] = SxClass.parse(polygon.getString())
  expect(parsed).toBeInstanceOf(DsnPolygon)
  const parsedPolygon = parsed as DsnPolygon
  expect(parsedPolygon.layer).toBe("1")
  expect(parsedPolygon.apertureWidth).toBe(5)
  expect(parsedPolygon.coordinates).toEqual([10, 20, 30, 40, 50, 60])
})

test("DsnPolygon keeps named layers and layerless polygons intact", () => {
  const named = new DsnPolygon({
    layer: "F.Cu",
    apertureWidth: 0,
    coordinates: [-3555, 1595, 3555, 1595, 3555, -755],
  })
  const [parsedNamed] = SxClass.parse(named.getString())
  expect((parsedNamed as DsnPolygon).layer).toBe("F.Cu")
  expect((parsedNamed as DsnPolygon).apertureWidth).toBe(0)
  expect((parsedNamed as DsnPolygon).coordinates).toEqual([
    -3555, 1595, 3555, 1595, 3555, -755,
  ])

  const layerless = new DsnPolygon({
    apertureWidth: 5,
    coordinates: [10, 20, 30, 40, 50, 60],
  })
  expect(layerless.getString()).toBe("(polygon 5 10 20 30 40 50 60 )")
  const [parsedLayerless] = SxClass.parse(layerless.getString())
  expect((parsedLayerless as DsnPolygon).layer).toBeUndefined()
  expect((parsedLayerless as DsnPolygon).apertureWidth).toBe(5)
  expect((parsedLayerless as DsnPolygon).coordinates).toEqual([
    10, 20, 30, 40, 50, 60,
  ])
})
