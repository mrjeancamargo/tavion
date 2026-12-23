# Immigration & citizenship updates (tavion.ie/citizenship/updates.html)

Data: tools/data/immigration_updates.json (list). Builder: tools/build_citizenship.py build_updates().
Pages: citizenship/update-<slug>.html + citizenship/updates.html (index). The "Updates" tab and the index appear only once there is at least one entry.
Sitemap: the builder adds missing update URLs to sitemap.xml and runs sitemap_dates.

Entry fields:
- id: unique key for the real-world change. Use the official URL of the announcement/act/notice, plus "#" and the date if one URL carries several changes. Never reuse an id (it is the duplicate guard).
- slug (lowercase-hyphen, unique), date (YYYY-MM-DD published here), updated (optional), category (Naturalisation law | Citizenship ceremonies | Immigration permissions | Employment permits | Fees & forms | Processing times | Other)
- title (<60 chars + " | Tavion"), desc (<155 chars), h1, summary (1–2 plain sentences)
- body_html: ≥400 words of specific content: What changed / Who it affects / What to do now / Dates; link the calculator or stamps pages where relevant
- faq: [[q, a], ...] (2–4), sources: [[label, url], ...]: official Irish Government sites only (gov.ie, irishimmigration.ie, oireachtas.ie, irishstatutebook.ie, enterprise.gov.ie, citizensinformation.ie)

Ledger of everything checked (published or skipped): D:\Repos\plugin\immigration-updates\seen.md

## "What's changing" pages and Portuguese pages
- The same build also writes citizenship/pt/*.html (Brazilian Portuguese, text in tools/citizenship_pt.py) and citizenship/whats-changing.html. Changes under citizenship/pt/ after a build are expected; commit them with the rest.
- When the 2026 citizenship Bill (122 of 2026) moves to a new stage, is amended or is signed, edit tools/data/bill_status.json: stage_en/next_en, stage_pt/next_pt and last_checked. The stage tracker on the oireachtas.ie Bill page can lag behind the debates, so check both.
- If an amendment changes the residence periods or adds transitional rules, the tables in build_changes(), tools/citizenship_pt.py (CHANGES) and evaluateProposed() in citizenship/js/calc.js must change too. Report it to the user instead of guessing. Test: node tools/tests/test_citizenship_calc.js
