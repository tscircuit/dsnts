import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveString } from "../base-classes/SxPrimitiveString"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { quoteSExprString } from "../utils/quoteSExprString"
import { DsnCaseSensitive } from "./DsnCaseSensitive"
import { DsnSpaceInQuotedTokens } from "./DsnSpaceInQuotedTokens"
import { DsnStringQuote } from "./DsnStringQuote"
import { DsnViaRotateFirst } from "./DsnViaRotateFirst"
import { SesHostCad } from "./SesHostCad"
import { SesHostVersion } from "./SesHostVersion"

/** A scalar parser name or the structured parser header used by KiCad and Eagle. */
export class DsnParser extends SxPrimitiveString {
  static override token = "parser"
  static override parentToken = "pcb"
  token = "parser"

  stringQuote?: DsnStringQuote
  spaceInQuotedTokens?: DsnSpaceInQuotedTokens
  hostCad?: SesHostCad
  hostVersion?: SesHostVersion
  caseSensitive?: DsnCaseSensitive
  viaRotateFirst?: DsnViaRotateFirst

  static override fromSexprPrimitives(parts: PrimitiveSExpr[]): DsnParser {
    const parser = new DsnParser("")
    const seen = new Set<string>()
    for (const part of parts) {
      if (typeof part === "string" || typeof part === "number") {
        if (parser.value) throw new Error("Duplicate parser name")
        parser.value = String(part)
        continue
      }
      if (
        !Array.isArray(part) ||
        part.length < 1 ||
        part.length > 2 ||
        (part.length > 1 &&
          typeof part[1] !== "string" &&
          typeof part[1] !== "number")
      ) {
        throw new Error("Invalid parser setting")
      }
      const setting =
        typeof part[1] === "number" ? [part[0]!, String(part[1])] : part
      const child = SxClass.parsePrimitiveSexpr(setting, {
        parentToken: DsnParser.token,
      })
      if (!(child instanceof SxClass)) throw new Error("Invalid parser setting")
      if (seen.has(child.token))
        throw new Error(`Duplicate parser setting: ${child.token}`)
      seen.add(child.token)
      if (
        (child instanceof DsnCaseSensitive ||
          child instanceof DsnSpaceInQuotedTokens ||
          child instanceof DsnViaRotateFirst) &&
        !/^(on|off)$/i.test(child.value)
      ) {
        throw new Error(`Expected on or off for ${child.token}`)
      }
      if (child instanceof DsnStringQuote) {
        if (typeof child.value !== "string" || child.value.length !== 1)
          throw new Error("Expected one string_quote character")
        parser.stringQuote = child
      } else if (child instanceof DsnSpaceInQuotedTokens)
        parser.spaceInQuotedTokens = child
      else if (child instanceof SesHostCad) parser.hostCad = child
      else if (child instanceof SesHostVersion) parser.hostVersion = child
      else if (child instanceof DsnCaseSensitive) parser.caseSensitive = child
      else if (child instanceof DsnViaRotateFirst) parser.viaRotateFirst = child
      else throw new Error("Unexpected parser setting")
    }
    return parser
  }

  override getChildren(): SxClass[] {
    const children: SxClass[] = []
    if (this.stringQuote) children.push(this.stringQuote)
    if (this.spaceInQuotedTokens) children.push(this.spaceInQuotedTokens)
    if (this.hostCad) children.push(this.hostCad)
    if (this.hostVersion) children.push(this.hostVersion)
    if (this.caseSensitive) children.push(this.caseSensitive)
    if (this.viaRotateFirst) children.push(this.viaRotateFirst)
    return children
  }

  override getString(): string {
    const plain =
      /^[A-Za-z0-9._-]+$/.test(this.value) &&
      this.value !== "nil" &&
      Number.isNaN(Number(this.value))
    const name = plain ? this.value : quoteSExprString(this.value)
    const opening = this.value ? `(parser ${name}` : "(parser"
    const children = this.getChildren()
    if (!children.length) return `${opening})`
    return [
      opening,
      ...children.map((child) => child.getStringIndented()),
      ")",
    ].join("\n")
  }
}

SxClass.register(DsnParser)
