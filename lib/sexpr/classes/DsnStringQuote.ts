import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveString } from "../base-classes/SxPrimitiveString"
import { quoteSExprString } from "../utils/quoteSExprString"

export class DsnStringQuote extends SxPrimitiveString {
  static override token = "string_quote"
  static override parentToken = "parser"
  token = "string_quote"

  override getString(): string {
    // The quote in (string_quote ") is a bare delimiter, not a string literal.
    if (this.value === '"' || this.value === "'") return super.getString()
    return `(string_quote ${quoteSExprString(this.value)})`
  }
}

SxClass.register(DsnStringQuote)
