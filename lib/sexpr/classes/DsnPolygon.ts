import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"

/**
 * DsnPolygon represents a (polygon ...) shape descriptor.
 * Used for defining polygon shapes in padstacks, planes, and boundaries.
 *
 * Format: (polygon <layer> <aperture_width> <x1> <y1> <x2> <y2> ...)
 * Example: (polygon F.Cu 0 -3555 1595 3555 1595 3555 -755 -3555 -755 -3555 1595)
 */
export interface DsnPolygonConstructorParams {
  layer?: string
  apertureWidth?: number
  coordinates?: number[]
}

export class DsnPolygon extends SxClass {
  static override token = "polygon"
  token = "polygon"

  private _layer?: string
  private _apertureWidth?: number
  private _coordinates: number[] = []

  constructor(params: DsnPolygonConstructorParams = {}) {
    super()
    if (params.layer !== undefined) this.layer = params.layer
    if (params.apertureWidth !== undefined)
      this.apertureWidth = params.apertureWidth
    if (params.coordinates !== undefined) this.coordinates = params.coordinates
  }

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): DsnPolygon {
    const polygon = new DsnPolygon()

    // Read positionally: a numeric-looking layer name is tokenized as a number
    // (e.g. `(polygon 1 5 10 20 30 40)`), so searching by primitive type
    // would mistake the aperture width for the layer and shift coordinates.
    // With a layer the argument count is even (layer + width + coordinate
    // pairs); without one it is odd, which keeps layerless polygons
    // unambiguous.
    const args = [...primitiveSexprs]
    const first = args[0]
    if (
      args.length >= 2 &&
      (typeof first === "string" ||
        (typeof first === "number" && args.length % 2 === 0))
    ) {
      args.shift()
      polygon._layer = String(first)
    }

    if (args.length >= 1 && typeof args[0] === "number") {
      polygon._apertureWidth = args.shift() as number
    }

    for (const p of args) {
      if (typeof p === "number") {
        polygon._coordinates.push(p)
      }
    }

    return polygon
  }

  get layer(): string | undefined {
    return this._layer
  }

  set layer(value: string | undefined) {
    this._layer = value
  }

  get apertureWidth(): number | undefined {
    return this._apertureWidth
  }

  set apertureWidth(value: number | undefined) {
    this._apertureWidth = value
  }

  get coordinates(): number[] {
    return [...this._coordinates]
  }

  set coordinates(value: number[]) {
    this._coordinates = [...value]
  }

  override getString(): string {
    const parts = [`(${this.token}`]

    if (this._layer) {
      parts.push(this._layer)
    }
    if (this._apertureWidth !== undefined) {
      parts.push(String(this._apertureWidth))
    }
    for (const coord of this._coordinates) {
      parts.push(String(coord))
    }

    parts.push(")")
    return parts.join(" ")
  }
}

SxClass.register(DsnPolygon)
