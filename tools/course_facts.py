"""
Extra facts on CAO course pages: entry requirements, duration, placement, fees, careers, getting there.
Data: data/course_facts.json (per course), data/campus_facts.json (once per campus), data/course_status.json (problems).
Every fact is written in our own words from the college's own page. Anything the page doesn't say is left out.
Run directly for a progress report.
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
def _load(n): return json.load(open(os.path.join(HERE, "data", n), encoding="utf-8"))
FACTS, CAMPUS, STATUS = _load("course_facts.json"), _load("campus_facts.json"), _load("course_status.json")

LABELS = [("duration", "Length"), ("places", "Places"), ("placement", "Work placement"), ("abroad", "Study abroad"),
          ("fees", "Fees"), ("accreditation", "Accreditation"), ("careers", "Where it leads"), ("routes", "Other routes")]

# Free Fees never covers these private colleges (Citizens Information, checked 31 Dec 2026). NCI and RCSI are in the scheme, so they are not listed.
PRIVATE = {"AC", "BY", "CT", "DB", "DS", "GB", "GC", "ID", "SC"}
FEES_URL = "https://www.citizensinformation.ie/en/education/third-level-education/fees-and-supports-for-third-level-education/fees/"

def _ul(items): return "<ul>" + "".join(f"<li>{i}</li>" for i in items) + "</ul>"

def nice(d):
    y, m, dd = d.split("-")
    return f"{int(dd)} {['January','February','March','April','May','June','July','August','September','October','November','December'][int(m) - 1]} {y}"

def html(c, short):
    """Section for a course page, or '' when the course hasn't been researched."""
    f = FACTS.get(c["code"])
    if not f: return ""
    cam = CAMPUS[f["campus"]]
    out = [f'<h2>What you study</h2><p>{f["study"]}</p>', f"<h2>Entry requirements for {c['code']}</h2>"]
    if f.get("entry_missing"): out.append(f'<p>{f["entry_missing"]}</p>')
    out.append(_ul(f["entry"]))
    out.append('<p class="muted small">You need these grades as well as the points. Meeting the points alone isn\'t enough.</p>')
    rows = "".join(f'<tr><th scope="row">{lab}</th><td>{f[k]}</td></tr>' for k, lab in LABELS if f.get(k))
    out.append(f'<h2>Course facts</h2><div class="table-wrap"><table class="facts"><tbody>{rows}</tbody></table></div>')
    if f.get("fees") and c["code"][:2] in PRIVATE: out.append(f'<p class="muted small">The Free Fees scheme <a href="{FEES_URL}" target="_blank" rel="noopener">doesn\'t cover private colleges</a> such as {short}, so you normally pay the tuition yourself. Ask the college for the full cost and whether you can claim tax relief. Fees can change each year.</p>')
    elif f.get("fees"): out.append('<p class="muted small">Most first-time EU undergraduates have tuition paid under the Free Fees scheme and pay the student contribution. Fees can change each year.</p>')
    out.append(f'<h2>Getting to {cam["name"]}</h2>{_ul(cam["travel"])}')
    if cam.get("housing"): out.append(f'<p><strong>Where to live:</strong> {cam["housing"]} <a href="{cam["housing_url"]}" target="_blank" rel="noopener">{short} accommodation page ↗</a></p>')
    out.append('<div class="btn-row"><a class="btn" href="https://www.transportforireland.ie/plan-a-journey/" target="_blank" rel="noopener" data-track="journey_planner" data-label="' + c["code"] + '">Plan your commute (TFI) ↗</a>'
               '<a class="btn" href="https://susi.ie/" target="_blank" rel="noopener" data-track="susi_click" data-label="' + c["code"] + '">Check the SUSI grant ↗</a></div>')
    out.append(f'<p class="muted small">Course and campus details checked on {nice(f.get("checked", "2026-12-23"))} against {short}\'s own pages. Bus routes and times change, so check before you travel.</p>')
    return "\n" + "\n".join(out)

def faqs(c, short):
    f = FACTS.get(c["code"])
    if not f: return []
    q = []
    if not f.get("entry_missing"): q.append((f"What are the entry requirements for {c['code']}?", "; ".join(f["entry"]) + "."))
    if f.get("duration"): q.append((f"How long is {c['title']} at {short}?", f["duration"] + "."))
    if f.get("placement"): q.append((f"Does {c['code']} have a work placement?", f["placement"]))
    return q

def sources(c):
    f = FACTS.get(c["code"])
    if not f: return []
    return [(f"campus_{f['campus']}_{i}", t, u) for i, (t, u) in enumerate(CAMPUS[f["campus"]]["sources"]) if u != c["url"]]

def report():
    cs = [c for c in _load("cao.json")["courses"] if c.get("offered2027")]
    done = [c for c in cs if c["code"] in FACTS]
    prob = [c for c in cs if c["code"] not in FACTS and (c["code"] in STATUS["problems"] or c["college"] in STATUS["colleges_blocked"])]
    return {"courses": len(cs), "done": len(done), "needs_other_source": len(prob), "pending": len(cs) - len(done) - len(prob)}

if __name__ == "__main__":
    codes = {c["code"] for c in _load("cao.json")["courses"]}
    assert not set(FACTS) - codes, "unknown course codes"
    for k, v in FACTS.items(): assert v["campus"] in CAMPUS and v["entry"] and v["study"], k
    print(report())
