import { expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import {
  DsnParser,
  parseSpectraDsn,
  parseSpectraSes,
  SesParser,
} from "lib/sexpr"
import { parseToPrimitiveSExpr } from "lib/sexpr/parseToPrimitiveSExpr"

function parserSection(text: string) {
  const [pcb] = parseToPrimitiveSExpr(text)
  if (!Array.isArray(pcb)) throw new Error("Expected PCB")
  return pcb.find((item) => Array.isArray(item) && item[0] === "parser")
}

test("round-trips the parser sections in KiCad, Eagle and minimal boards", () => {
  for (const file of [
    "BBD_Mars-64.dsn",
    "Issue110-testPCBSpecctraFile.dsn",
    "Issue145-smoothieboard.dsn",
    "Issue367-Charger.dsn",
    "Issue270-non-ansi_bracket.dsn",
    "empty_board.dsn",
  ]) {
    const text = readFileSync(`demos/${file}`, "utf8")
    const original = parserSection(text)
    expect(original).toBeDefined()
    const board = parseSpectraDsn(text)
    const saved = board.getString()
    expect(parserSection(saved)).toEqual(original)
    expect(saved).toContain('(string_quote ")')
    expect(parserSection(parseSpectraDsn(saved).getString())).toEqual(original)
  }
})

test("keeps a structured header when editing the unit or host version", () => {
  const board = parseSpectraDsn(
    `(pcb a (parser (host_version "1.2") (host_cad "CAD tool") (case_sensitive off)) (unit mil))`,
  )
  expect(board.parser).toBe("CAD tool")
  expect(board.parserSection).toBeInstanceOf(DsnParser)
  board.parserSection!.hostVersion!.version = 'Build "B"'
  board.unit = "mm"
  const saved = board.getString()
  expect(parserSection(saved)).toEqual([
    "parser",
    ["host_cad", "CAD tool"],
    ["host_version", 'Build "B"'],
    ["case_sensitive", "off"],
  ])
  expect(parseSpectraDsn(saved).unit).toBe("mm")
  board.parser = "other tool"
  expect(parserSection(board.getString())).toEqual(["parser", "other tool"])
})

test("preserves empty and scalar headers independently of SES parser dispatch", () => {
  for (const section of [
    "(parser)",
    "(parser dsnts)",
    '(parser "007")',
    '(parser "a b")',
  ]) {
    const text = `(pcb a ${section})`
    expect(parserSection(parseSpectraDsn(text).getString())).toEqual(
      parserSection(text),
    )
  }
  const session = parseSpectraSes(
    '(session s (routes (parser (host_cad "Tool"))))',
  )
  expect(session.routes?.parser).toBeInstanceOf(SesParser)
})

test("rejects unknown parser options instead of dropping them", () => {
  expect(() =>
    parseSpectraDsn("(pcb a (parser (unknown_setting on)))"),
  ).toThrow(/unknown_setting/)
})

test("keeps the scalar API and rejects invalid nested values", () => {
  const parser = new DsnParser("dsnts")
  parser.set("DSN writer")
  expect(parser.getString()).toBe('(parser "DSN writer")')
  for (const section of [
    "(case_sensitive auto)",
    "(case_sensitive on) (case_sensitive off)",
    "(via_rotate_first (on))",
    "(string_quote)",
    "(space_in_quoted_tokens on off)",
  ]) {
    expect(() => parseSpectraDsn(`(pcb a (parser ${section}))`)).toThrow()
  }
})
