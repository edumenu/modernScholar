import fs from "fs"
import path from "path"

import {
  parseCsv,
  validateCsvRows,
  CSV_ISSUE_LABELS,
  type CsvIssue,
  type CsvIssueKind,
  type LinkReport,
  type EnrichedScholarship,
} from "./utils"

const ROOT = path.resolve(__dirname, "..")
const CSV_PATH = path.join(ROOT, "MasterScholarshipList.csv")
const LINK_REPORT_PATH = path.join(__dirname, "output", "link-report.json")
const ENRICHED_PATH = path.join(ROOT, "src", "data", "scholarships-enriched.json")

// A corrupt or half-written file is reported like a missing one rather than
// crashing the report.
function readJson<T>(filePath: string): T | null {
  if (!fs.existsSync(filePath)) return null
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T
  } catch {
    return null
  }
}

function mtime(filePath: string): number {
  return fs.existsSync(filePath) ? fs.statSync(filePath).mtimeMs : 0
}

function cell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\s+/g, " ").trim()
}

function renderIssues(issues: CsvIssue[]): string[] {
  const lines: string[] = []
  for (const kind of Object.keys(CSV_ISSUE_LABELS) as CsvIssueKind[]) {
    const matching = issues.filter((issue) => issue.kind === kind)
    if (matching.length === 0) continue
    lines.push(`**${CSV_ISSUE_LABELS[kind]}** (${matching.length})`, "")
    for (const issue of matching) {
      lines.push(`- record ${issue.record}: ${issue.name || "(unnamed)"} — ${issue.detail}`)
    }
    lines.push("")
  }
  return lines
}

function main() {
  const rows = parseCsv(CSV_PATH)
  const issues = validateCsvRows(rows)
  const linkReport = readJson<LinkReport[]>(LINK_REPORT_PATH)
  const enriched = readJson<EnrichedScholarship[]>(ENRICHED_PATH)

  // Date only: a time of day would make every regeneration a spurious diff.
  // The date is in the file name too, so each day's run keeps its own snapshot.
  const generated = new Date().toISOString().slice(0, 10)
  const reportPath = path.join(ROOT, `ScholarshipGenerationReport-${generated}.md`)
  const out: string[] = [
    "# Pipeline Report",
    "",
    `Generated ${generated} from \`MasterScholarshipList.csv\` (${rows.length} rows). Regenerate with \`npm run pipeline-report\`.`,
    "",
  ]

  const stale: string[] = []
  if (!linkReport) stale.push("No readable link report. Run `npm run check-links`.")
  else if (mtime(LINK_REPORT_PATH) < mtime(CSV_PATH)) stale.push("The CSV changed after the last link check. New or changed links need `npm run check-links`; other edits only need `npm run scrape-scholarships`.")
  if (!enriched) stale.push("No readable enriched data. Run `npm run scrape-scholarships`.")
  else {
    if (mtime(ENRICHED_PATH) < Math.max(mtime(LINK_REPORT_PATH), mtime(CSV_PATH))) stale.push("The enriched data is older than the CSV or link report. Re-run `npm run scrape-scholarships`.")
    if (enriched.length < rows.length - issues.filter((i) => i.kind === "duplicate-slug").length) stale.push(`The enriched data holds ${enriched.length} scholarships but the CSV has ${rows.length} rows. A \`--season\` or partial run overwrote it; re-run \`npm run scrape-scholarships\` with no flags.`)
  }
  if (stale.length > 0) {
    out.push("## Stale artifacts", "", ...stale.map((s) => `- ${s}`), "")
  }

  const count = (status: LinkReport["status"]) => linkReport?.filter((r) => r.status === status).length ?? 0
  const dead = linkReport?.filter((r) => r.status === "dead" || r.status === "unknown") ?? []
  // Rows added after the last link check have a link nobody has verified.
  const checkedSlugs = new Set(linkReport?.map((r) => r.slug) ?? [])
  const unchecked = enriched?.filter((s) => s.link && !checkedSlugs.has(s.id)) ?? []
  const tagged = enriched?.filter((s) => s.eligibilityTags.length > 0).length ?? 0
  const untagged = (enriched?.length ?? 0) - tagged

  out.push(
    "## Summary",
    "",
    "| Step | Result |",
    "|------|--------|",
    `| CSV pre-flight | ${issues.length === 0 ? "clean" : `${issues.length} issue(s)`} |`,
    `| Link check | ${linkReport ? `${linkReport.length} URLs: ${count("alive")} alive, ${count("redirect")} redirect, ${dead.length} dead` : "not run"} |`,
    `| Scrape | ${enriched ? `${enriched.length} scholarships in output${unchecked.length > 0 ? ` (${unchecked.length} never link-checked)` : ""}` : "not run"} |`,
    `| Eligibility tags | ${enriched ? `${tagged} tagged, ${untagged} untagged` : "not run"} |`,
    ""
  )

  const actions: string[] = []
  if (dead.length > 0) actions.push(`Fix or replace the ${dead.length} dead link(s) below in the CSV.`)
  if (unchecked.length > 0) actions.push(`${unchecked.length} scholarship(s) were added after the last link check. Run \`npm run check-links\`.`)
  if (issues.some((i) => i.kind === "duplicate-slug")) actions.push("Duplicate name + deadline rows collapse to one entry. Delete the extra row or change its deadline.")
  if (issues.some((i) => i.kind === "missing-education-level")) actions.push("Rows with a blank education level only appear under the All filter.")
  if (issues.some((i) => i.kind === "malformed-deadline" || i.kind === "misspelled-month")) actions.push("Malformed deadlines sort to January 1. Use `Month DD`.")
  if (actions.length > 0) {
    out.push("## Action items", "", ...actions.map((a) => `- ${a}`), "")
  }

  if (dead.length > 0) {
    out.push(`## Dead links (${dead.length})`, "", "| Status | Scholarship | URL |", "|--------|-------------|-----|")
    for (const r of dead) out.push(`| ${r.statusCode ?? "n/a"} | ${cell(r.name)} | ${cell(r.url)} |`)
    out.push("")
  }

  if (unchecked.length > 0) {
    out.push(`## Never link-checked (${unchecked.length})`, "", "| Scholarship | URL |", "|-------------|-----|")
    for (const s of unchecked) out.push(`| ${cell(s.name)} | ${cell(s.link)} |`)
    out.push("")
  }

  if (issues.length > 0) {
    out.push(`## CSV issues (${issues.length})`, "", ...renderIssues(issues))
  }

  if (untagged > 0) {
    out.push(
      "## Untagged scholarships",
      "",
      `${untagged} scholarships matched no eligibility keyword and only appear without a tag filter. \`npm run tag-eligibilities\` prints the full list.`,
      ""
    )
  }

  fs.writeFileSync(reportPath, out.join("\n"))
  console.log(`Report written to ${reportPath}`)
}

main()
