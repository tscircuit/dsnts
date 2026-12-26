import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveString } from "../base-classes/SxPrimitiveString"

export class DsnSpaceInQuotedTokens extends SxPrimitiveString {
  static override token = "space_in_quoted_tokens"
  static override parentToken = "parser"
  token = "space_in_quoted_tokens"
}

SxClass.register(DsnSpaceInQuotedTokens)
