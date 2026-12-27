import { SxClass } from "../base-classes/SxClass"
import { type PrimitiveSExpr, printSExpr } from "../parseToPrimitiveSExpr"
import { quoteSExprString } from "../utils/quoteSExprString"
import { DsnPins } from "./DsnPins"

/** An ordered original/replacement pair, unlike a variable-length net pin list. */
export class SesPins extends DsnPins {
  static override parentToken = "was_is"

  static override fromSexprPrimitives(args: PrimitiveSExpr[]): SesPins {
    const refs: string[] = []
    for (let i = 0; i < args.length; i++) {
      const part = args[i]
      if (typeof part !== "string")
        throw new Error("Expected two pin references")

      // Separately quoted IDs, e.g. "J1"-"D+", arrive as three atoms.
      const next = args[i + 1]
      const suffix = args[i + 2]
      if (next === "-" && typeof suffix === "string") {
        refs.push(`${quoteSExprString(part)}-${quoteSExprString(suffix)}`)
        i += 2
      } else if (/^[^\s"()-]+-$/.test(part) && typeof next === "string") {
        // X14-"D-" splits into X14- and D-. A complete ref like J1-D-
        // already has a separator and must not absorb the next pin.
        refs.push(`${part}${quoteSExprString(next)}`)
        i++
      } else {
        refs.push(printSExpr(part))
      }
    }
    if (refs.length !== 2) throw new Error("Expected two pin references")
    return new SesPins({ pinRefs: refs })
  }
}

SxClass.register(SesPins)
