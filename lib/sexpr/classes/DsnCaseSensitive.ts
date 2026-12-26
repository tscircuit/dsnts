import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveString } from "../base-classes/SxPrimitiveString"

export class DsnCaseSensitive extends SxPrimitiveString {
  static override token = "case_sensitive"
  static override parentToken = "parser"
  token = "case_sensitive"
}

SxClass.register(DsnCaseSensitive)
