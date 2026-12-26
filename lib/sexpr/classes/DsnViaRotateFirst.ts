import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveString } from "../base-classes/SxPrimitiveString"

export class DsnViaRotateFirst extends SxPrimitiveString {
  static override token = "via_rotate_first"
  static override parentToken = "parser"
  token = "via_rotate_first"
}

SxClass.register(DsnViaRotateFirst)
