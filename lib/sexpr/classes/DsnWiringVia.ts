import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { quoteSExprString } from "../utils/quoteSExprString"
import { toStringValue } from "../utils/toStringValue"

export interface DsnWiringViaConstructorParams {
  padstackId: string
  coordinates: number[]
  children?: SxClass[]
}

/** A placement in (wiring), separate from the padstack list in (structure). */
export class DsnWiringVia extends SxClass {
  static override token = "via"
  static override parentToken = "wiring"
  token = "via"

  padstackId: string
  private _coordinates: number[] = []
  private _children: SxClass[]

  constructor(params: DsnWiringViaConstructorParams) {
    super()
    this.padstackId = params.padstackId
    this.coordinates = params.coordinates
    this._children = [...(params.children ?? [])]
  }

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): DsnWiringVia {
    const [id, ...rest] = primitives
    const padstackId = toStringValue(id)
    if (padstackId === undefined) throw new Error("Missing via padstack ID")

    const coordinates: number[] = []
    const children: SxClass[] = []
    for (const item of rest) {
      if (typeof item === "number" && children.length === 0) {
        coordinates.push(item)
        continue
      }
      const child = SxClass.parsePrimitiveSexpr(item, {
        parentToken: DsnWiringVia.token,
      })
      if (!(child instanceof SxClass)) throw new Error("Invalid via attribute")
      children.push(child)
    }

    return new DsnWiringVia({ padstackId, coordinates, children })
  }

  get coordinates(): number[] {
    return [...this._coordinates]
  }

  set coordinates(values: number[]) {
    if (values.length === 0 || values.length % 2 !== 0) {
      throw new Error("Expected coordinate pairs for a wiring via")
    }
    this._coordinates = [...values]
  }

  override getChildren(): SxClass[] {
    return [...this._children]
  }

  override getString(): string {
    const name = quoteSExprString(this.padstackId)
    const start = `(via ${name} ${this._coordinates.join(" ")}`
    if (!this._children.length) return `${start})`
    const children = this._children.map((child) => child.getStringIndented())
    return [start, ...children, ")"].join("\n")
  }
}

SxClass.register(DsnWiringVia)
