# Pipeline Report

Generated 2026-12-11 from `MasterScholarshipList.csv` (752 rows). Regenerate with `npm run pipeline-report`.

## Summary

| Step | Result |
|------|--------|
| CSV pre-flight | 9 issue(s) |
| Link check | 752 URLs: 653 alive, 81 redirect, 18 dead |
| Scrape | 746 scholarships in output |
| Eligibility tags | 477 tagged, 269 untagged |

## Action items

- Fix or replace the 18 dead link(s) below in the CSV.
- Duplicate name + deadline rows collapse to one entry. Delete the extra row or change its deadline.
- Rows with a blank education level only appear under the All filter.
- Malformed deadlines sort to January 1. Use `Month DD`.

## Dead links (18)

| Status | Scholarship | URL |
|--------|-------------|-----|
| 404 | Students Rising Above Scholars Program | https://studentsrisingabove.org/programs/ |
| 404 | Courageous Persuaders- Passenger Empowerment | https://courageouspersuaders.com/passenger-empowerment/ |
| 404 | Gold Award Girl Scouts | https://www.girlscouts.org/en/members/for-girl-scouts/badges-journeys-awards/highest-awards/gold-award/gold-award-scholarship.html |
| 404 | HBCU Bound Scholarship | https://thehbcualum.com/blogs/news/2026-scholarship-application |
| n/a | BMO Capital Markets Equity Through Education Scholarship | https://limeconnect.com/awards/bmo_capital/ |
| 404 | Gold Award Girl Scouts | https://www.girlscouts.org/en/members/for-girl-scouts/badges-journeys-awards/highest-awards/gold-award/gold-award-scholarship.html |
| 403 | Beta Mu Chapter of Lambda Pi Alpha Sorority: Undergraduate Nursing Student Scholarship | https://www.lambdapialpha.org/scholarship-information.html |
| 403 | Beta Mu Chapter of Lambda Pi Alpha Sorority: Graduate Nursing Student Scholarship | https://www.lambdapialpha.org/scholarship-information.html |
| n/a | All Star Verified Scholarship | https://www.verifiedscholarships.com/scholarship-program/ |
| n/a | College Is Power (C.I.P) Scholarship | https://www.collegeispower.com/scholarship.cfm |
| 404 | Adam Ferrari Health Science Scholarship | https://www.theferrarifoundation.org/apply- |
| n/a | All Star Verified Scholarship | https://www.verifiedscholarships.com/scholarship-program/ |
| n/a | Return 2 College Scholarship | https://www.return2college.com/awardprogram.cfm |
| n/a | NNCC Career Mobility Scholarship - Technicians & LPN/LVNs | https://www.nncc-exam.org/awards/career-mobility-scholarships/career-mobility-scholarship-application |
| n/a | NNCC Career Mobility Scholarship - CNN-NP | https://www.nncc-exam.org/awards/career-mobility-scholarships/career-mobility-scholarship-application |
| 520 | Justice Pays Scholarship Essay Contest | https://www.justicepays.com/scholarship/ |
| n/a | College Is Power (C.I.P) Scholarship | https://www.collegeispower.com/scholarship.cfm |
| n/a | All Star Verified Scholarship | https://www.verifiedscholarships.com/scholarship-program/ |

## CSV issues (9)

**Missing education level** (2)

- record 107: Martin Luther King Jr. Memorial Scholarship Program — blank — the scholarship will only ever appear under the All filter
- record 305: The MKFM Resilient Student Scholarship — blank — the scholarship will only ever appear under the All filter

**Malformed deadline** (1)

- record 5: “an Ideal Lawyer’s Portrait: Representation Matters” Scholarship — "" is not "Month DD" — it will parse to January 1 and sort wrongly

**Duplicate name + deadline** (6)

- record 215: Young American Creative Patriotic Art Contest — same name + deadline as record 209 — only one of the two survives
- record 295: Stephen Phillips Memorial Scholarship — same name + deadline as record 290 — only one of the two survives
- record 341: Single Parent Scholarship — same name + deadline as record 327 — only one of the two survives
- record 466: Bernal-Mora & Nickolaou Annual Single Parent Scholarship — same name + deadline as record 448 — only one of the two survives
- record 550: SBB Research Group Foundation STEM Scholarship — same name + deadline as record 512 — only one of the two survives
- record 750: Zack Zolin Scholarship — same name + deadline as record 729 — only one of the two survives

## Untagged scholarships

269 scholarships matched no eligibility keyword and only appear without a tag filter. `npm run tag-eligibilities` prints the full list.
