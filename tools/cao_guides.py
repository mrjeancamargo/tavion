"""
Two CAO guides: for parents/guardians and for guidance counsellors.
Called by build_cao.py (full build, or on their own with:  python tools/build_cao.py --guides).
Every figure comes from the official pages listed in SRC below, read on the CHECKED date.
"""
from sitekit import lis, table, faq_ld, faq_html, key_facts, eur

CHECKED = "23 December 2026"
SRC = {
    "parents": ("CAO – A guide for parents and guardians 2027 (PDF)", "https://www2.cao.ie/downloads/documents/2027/CAOparentsguide2027.pdf"),
    "handbook": ("CAO – Handbook 2027", "https://www.cao.ie/handbook.php"),
    "feetable": ("CAO – 2027 application fees", "https://www.cao.ie/help_files/fees.php"),
    "restricted": ("CAO – Restricted-application courses", "https://www.cao.ie/index.php?page=restrictedcourses&bb=restrictions"),
    "schools": ("CAO – Guidance / Schools", "https://www.cao.ie/index.php?page=schools"),
    "decemail": ("CAO – Guidance counsellor e-mail, December 2026", "https://www2.cao.ie/schools_corr/2026/December-2026-GC-email.html"),
    "alerts": ("CAO – 2027 HEI alert lists", "https://www.cao.ie/index.php?page=alertlists&bb=schools"),
    "exemptions": ("CAO – Language exemptions", "https://www.cao.ie/exemptions"),
    "hearcrit": ("Access College – HEAR eligibility criteria", "https://accesscollege.ie/hear/how-do-i-apply/eligibility-criteria/"),
    "daresteps": ("Access College – Steps to making a DARE application", "https://accesscollege.ie/dare/how-do-i-apply/steps-to-making-an-application/"),
    "cpd": ("Access College – DARE and HEAR webinars for professionals, January 2027", "https://accesscollege.ie/join-our-dare-hear-cpd-webinar-series-in-january-2027/"),
    "hearnight": ("Access College – Step-by-step HEAR session, 28 January 2027", "https://accesscollege.ie/hear-step-by-step-guide-2027/"),
    "susi27": ("SUSI – Budget 2027 changes", "https://www.susi.ie/news/budget-2027-/"),
    "susirates": ("SUSI – Undergraduate income thresholds and grant rates", "https://www.susi.ie/eligibility-criteria/income/full-time-undergraduate-income-thresholds-and-grant-award-rates/"),
    "tcdfee": ("Trinity College – Budget 2027 student contribution", "https://www.tcd.ie/academicregistry/fees-and-payments/budget/"),
    "revfees": ("Revenue – Tuition fees paid for third level education", "https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/education/tuition-fees-paid-for-third-level-education/index.aspx"),
    "revrent": ("Revenue – Rent Tax Credit", "https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/land-and-property/rent-credit/index.aspx"),
}

FEE = 2350  # maximum student contribution after Budget 2027
def ext(url, text): return f'<a href="{url}" target="_blank" rel="noopener">{text}</a>'
def src(k, text): return ext(SRC[k][1], text)
def money(n): return eur(n, 2 if n % 1 else 0)
def tick(items): return '<ul class="ticks">' + "".join(f"<li>☐ {i}</li>" for i in items) + "</ul>"
PRINT = '<p class="no-print"><button type="button" class="btn" onclick="window.print()">🖨 Print this page</button></p>'

def parents(b):
    grant = lambda *g: [money(FEE - x) for x in g]
    fee_rows = [["Under €64,315"] + grant(FEE, FEE), ["€64,315 to €71,299"] + grant(FEE * .5, FEE * .75),
                ["€71,300 to €119,999"] + grant(500, 750), ["€120,000 to €150,000"] + grant(0, 500), ["Over €150,000"] + grant(0, 0)]
    fee_rows[1][0], fee_rows[2][0] = "From €64,315 to under €71,300", "From €71,300 to under €120,000"
    relief = (2 * FEE - FEE) * .2
    faqs = [
        ("Can I fill in the CAO form for my child?", "You can sit with them, but the application is theirs. The CAO needs an email address that only the applicant uses, and all the important messages go there. Agree now who will check it, and how often."),
        ("What is the last day to apply to the CAO for 2027?", "1 February 2027 at 17:00 for the normal €50 fee, or 20 January at 17:00 for the €35 online fee. Late applications cost €65 and are accepted from 5 March to 1 May, but restricted courses can't be included in a late application."),
        ("Does my child need a final course list by 1 February?", "No, unless a course is restricted or they are a mature applicant. Everyone else can add, remove and reorder courses for free from 5 May to 1 July 2027."),
        ("How much is the student contribution for 2027?", "The maximum is €2,350 a year after a permanent €150 cut in Budget 2027. A SUSI grant can pay some or all of it. Some courses, including those at private colleges, charge separate tuition fees."),
        ("If my child accepts an offer in Round 1, can they still get a better one?", "Yes. Accepting doesn't stop an offer of a course higher on their list in a later round. They can accept the new offer or ignore it, and accepting it cancels the first one."),
        ("What if my child gets no offer?", "First check the CAO account for errors: anyone without an offer gets a Check and Confirm email. Then look at later rounds, the Available Places list, and PLC courses that lead back into college."),
    ]
    body = f"""<p class="lead">Your son or daughter is applying to college. Here's what you need to do, what they need to do themselves, what it will cost, and what happens in August.</p>
<p class="updated">CAO 2027 · Checked {CHECKED}</p>
{key_facts(["<strong>20 January 2027 (17:00)</strong>: last day to apply online for <strong>€35</strong>. After that it's €50 until <strong>1 February (17:00)</strong>.",
            "They don't need a final course list yet. <strong>Changes are free from 5 May to 1 July</strong>, except for restricted courses.",
            "The student contribution is now <strong>€2,350 a year at most</strong>. SUSI can pay some or all of it.",
            "From September 2027, families with <strong>two or more students</strong> and income up to €150,000 can get more help.",
            "The grant is a <strong>separate application to SUSI</strong>. Ticking the SUSI box on the CAO form isn't an application."])}
<div class="ad" data-slot="content"></div>
<h2>Who does what</h2>
{table(["Your part", "Their part"], [
    ["Put the deadlines in the family calendar", "Create the CAO account, using an email only they use"],
    ["Talk about costs, travel and where they would live", "Research courses and check the entry requirements"],
    ["Gather income documents for SUSI, and for HEAR if it applies", "Put courses in the order they really want them"],
    ["Ask whether they have read the latest CAO email", "Read every CAO email and fix mistakes straight away"],
    ["Be around the week the offers come out", "Accept the offer online before the reply date"]])}
<h2>What to do, month by month</h2>
{table(["When", "What to do"], [
    ["Now to 20 January", "Apply online and pay €35. An unfinished course list is fine."],
    ["By 1 February (17:00)", "Final day for a normal application (€50). They must be registered by now to use HEAR or DARE later."],
    ["5 February to 1 March", "Add a restricted course or fix the list for €10."],
    ["1 March (17:00)", "Finish the HEAR and DARE forms online."],
    ["10 March (17:00)", "HEAR and DARE documents must have <strong>arrived</strong> at the CAO by post."],
    ["Spring", "Apply to SUSI when it opens. Last year that was 1 April. You don't need to wait for a college offer."],
    ["May", "Change of Mind opens on 5 May. Check every line of the Check and Confirm email."],
    ["23 June", "HEAR and DARE results. Appeals close on 2 July."],
    ["1 July (17:00)", "Change of Mind closes. This is the final course list."],
    ["August", "Results, then Round 1 offers. The CAO hasn't announced the dates yet."]])}
<p><a href="dates-2027.html">All CAO dates for 2027 →</a> · <a href="how-to-fill-in-cao-form.html">How to fill in the CAO form →</a></p>
<h2>What college will cost</h2>
<p>On publicly funded courses, the State pays tuition for students who qualify under the Free Fees Initiative. They pay a <strong>student contribution</strong> instead. Budget 2027 cut the maximum from €2,500 to <strong>€2,350</strong>. Not every student or course qualifies, so check the fees on the college's own page.</p>
<h3>What you could pay for each student in 2027/28</h3>
{table(["Household income", "One student", "Two or more students"], fee_rows)}
<p class="muted small">For courses covered by free fees, with fewer than four dependent children. We worked this out from SUSI's announced 2027/28 grants and its 2026/27 income limits, which could still change. The limits are higher for bigger families, and rise by up to €4,950 for each extra person in full-time education. All the new measures need legislation before they apply.</p>
<h3>Help with living costs</h3>
<p>Families on lower incomes can also get a SUSI <strong>maintenance grant</strong>. The higher rate is for students whose college is 30km or more from home.</p>
{table(["Income under", "College under 30km away", "College 30km or more away"], [["€29,600 (special rate)*", "€3,375", "€8,293"], ["€47,010", "€1,854", "€4,934"], ["€48,270", "€1,403", "€3,691"], ["€51,040", "€1,019", "€2,824"], ["€58,470", "€640", "€1,950"]])}
<p class="muted small">Yearly rates from September 2027, for families with fewer than four dependent children. Apart from the special rate, the limits shown are for 2026/27. *The special rate also requires a qualifying long-term social welfare payment.</p>
<p>SUSI looks at gross income from the <strong>previous calendar year</strong>. That was 2025 for 2026/27 grants, so expect 2026 income to count for a September 2027 start. Try SUSI's {ext("https://www.susi.ie/eligibility-reckoner-app-irish/index.html", "eligibility indicator")} before you decide you won't qualify.</p>
<h3>Tax you can claim back</h3>
{lis([f"<strong>Fees:</strong> 20% relief on what you pay above a set amount, which is taken off once however many students you pay for. For 2026, Revenue cut that amount to €2,350 for full-time courses. If the same amount applies when you pay €2,350 for each of two students, you'd get <strong>{money(relief)}</strong> back. <a href='../tax-refund/tuition-fees.html'>Tax relief on college fees →</a>",
      "<strong>Rent:</strong> parents can claim the Rent Tax Credit on a student's accommodation, including digs, if the conditions are met. <a href='../tax-refund/rent-tax-credit-students.html'>Rent credit for students →</a>"])}
<div class="ad" data-slot="content"></div>
<h2>Is it affordable? Work it out before they fall in love with a course</h2>
<p>Do this for each college high on the list, and for <strong>every year</strong> of the course:</p>
{tick(["Student contribution or tuition, after any grant", "Rent or digs, or the daily cost of commuting", "Food, books, a laptop and phone", "Extra course costs, such as equipment, uniforms or field trips", "Travel and accommodation for work placement", "What they could earn part-time without the course suffering"])}
<p>Our <a href="colleges.html">college pages</a> list every course at each college, and <a href="counties.html">courses by county</a> shows what's available close to home.</p>
<h2>How to help with the course list</h2>
{lis(["<strong>Order by what they want, not by points.</strong> They're offered the highest course on each list that they qualify for. Putting a “safe” course first can cost them the one they wanted.",
      "<strong>Use both lists.</strong> There are 10 places for Level 8 courses and 10 for Level 7/6. One list doesn't affect the other.",
      "<strong>Check the entry requirements as well as the points.</strong> Without the required subjects and grades, high points won't get them in.",
      "<strong>Treat last year's points as a guide.</strong> They move every year.",
      "<strong>Ask about the course, not only the college.</strong> What are the modules? How many hours a week? Is there a placement? Where do graduates end up?"])}
<p><a class="btn" href="what-can-i-get.html">🔎 See courses by points, county and subject</a></p>
<h2>Does HEAR or DARE apply to your family?</h2>
<p>These two schemes offer places on reduced points. Students must be under 23 on 1 January 2027.</p>
{table(["Scheme", "Who it's for", "What you may need"], [
    ["<strong>HEAR</strong>", "Families on lower incomes who also meet other conditions, such as having a medical card, a means-tested payment or attending a DEIS school", "Proof of income for all of 2025. The limit is €58,470 with fewer than four dependent children."],
    ["<strong>DARE</strong>", "Students whose disability has affected their education, including dyslexia, ADHD, autism and long-term illness", "A statement completed by the school, plus medical or psychological evidence"]])}
<p>Access College runs a free online session on the HEAR form for students and parents on <strong>Thursday 28 January 2027 at 19:00</strong>. {src("hearnight", "Register here")}. <a href="hear-dare.html">More about HEAR and DARE →</a></p>
<h2>August: results and offers</h2>
<div class="card"><ol class="steps">
<li><strong>Round 1 offers go online at 14:00</strong> on the day. They're also sent by email and text.</li>
<li><strong>They may get two offers</strong>, one from each list, but can accept only one.</li>
<li><strong>Accept online before the reply date.</strong> The offer is only open until then.</li>
<li><strong>Accepting doesn't close the door.</strong> If a course higher on the list opens up in a later round, they can still be offered it.</li>
<li><strong>Want to defer for a year?</strong> They should <em>not</em> accept. They must email the college's Admissions Office with “DEFERRED ENTRY” in the subject line, at least two days before the reply date.</li>
<li><strong>If a Leaving Cert appeal raises their points</strong>, their place in the queue is updated. If the course is already full, they may be offered a place for the following year.</li>
</ol></div>
<h2>If it doesn't go to plan</h2>
{lis(["<strong>No offer yet:</strong> more rounds follow Round 1, and places do open up.",
      "<strong>Available Places:</strong> after Round 1 the CAO lists courses that still have places. Applying for one is free if they already have a CAO application.",
      "<strong>Level 7/6 first:</strong> many of these courses lead on to a Level 8 degree.",
      "<strong>PLC:</strong> a one-year course can lead to college with QQI points. <a href='qqi-fet.html'>How QQI points work →</a>",
      "<strong>Apprenticeships:</strong> earn while training. These are outside the CAO: see " + ext("https://apprenticeship.ie/", "apprenticeship.ie") + "."])}
{PRINT}
<h2>Questions parents ask</h2>
{faq_html(faqs)}
<div class="cta"><h2>Start with their expected grades</h2><p>See their points and the courses within reach.</p><a class="btn" href="./">CAO points calculator</a> <a class="btn" href="guidance-counsellors-guide.html">For guidance counsellors</a></div>"""
    b.app.page("parents-guide.html", "CAO 2027 Parents' Guide – Deadlines, Costs, SUSI Grants & Offers",
               "A plain guide to the CAO for parents in 2027: what to do each month, the €2,350 student contribution, SUSI grants, tax relief, HEAR/DARE and how August offers work.",
               body, jsonld=[faq_ld(faqs)], crumbs=[("CAO points", "./"), ("Parents' guide", None)], h1="The CAO: a guide for parents (2027)",
               sources=("parents", "handbook", "dates", "feetable", "susi27", "susirates", "tcdfee", "revfees", "revrent", "hearcrit", "daresteps", "hearnight"),
               cross=b.CROSS, priority="0.9", share_text="CAO 2027 guide for parents – deadlines, costs, grants and offers:")

def counsellors(b):
    C = b.COURSES
    val = lambda c, y, k="r1": b.pp(c["points"].get(y, {}).get(k))
    clean = lambda p: p and p["value"] and p["value"] <= 625 and not p["test"]
    moves = [val(c, "2026")["value"] - val(c, "2025")["value"] for c in b.NONPORT if clean(val(c, "2026")) and clean(val(c, "2025"))]
    n, up, down = len(moves), sum(d > 0 for d in moves), sum(d < 0 for d in moves)
    near, big = sum(abs(d) <= 20 for d in moves), sum(abs(d) >= 50 for d in moves)
    late = [val(c, "2025")["value"] - val(c, "2025", "eos")["value"] for c in b.NONPORT if clean(val(c, "2025")) and clean(val(c, "2025", "eos"))]
    aqa = sum(1 for c in C if val(c, "2026") and val(c, "2026")["aqa"])
    rnd = sum(1 for c in C if val(c, "2026") and val(c, "2026")["random"])
    restricted = [c for c in C if c["restricted"]]
    by = {}
    for c in restricted: by[c["college"]] = by.get(c["college"], 0) + 1
    rest = ", ".join(f"{b.COL[k][0]} ({v})" for k, v in sorted(by.items(), key=lambda x: (-x[1], b.COL[x[0]][0])))
    lv = lambda k: sum(1 for c in C if c["level"] == k)
    faqs = [
        ("Can a student add a restricted course after 1 February?", "Yes, until 1 March 2027 at 17:00 for a €10 fee, as long as they applied to the CAO by 1 February at 17:00. Restricted courses can't be included in a late application, and normally can't be added at Change of Mind."),
        ("Does a school Irish exemption count for college entry?", "Not by itself. The CAO says a school exemption isn't enough. The student must also apply to the NUI for its colleges. Trinity, UL and Mary Immaculate College run their own second-language exemptions."),
        ("When are HEAR and DARE forms due in 2027?", "Students must apply to the CAO by 1 February, finish the online HEAR or DARE form by 1 March at 17:00, and have documents at the CAO by post by 10 March at 17:00."),
        ("Which part of the DARE form does the school complete?", "Section B, the Educational Impact Statement. The school may also complete Section D, the School Statement, for a student applying under dyslexia or significant literacy difficulties without a full psychological assessment report."),
        ("Can I use these pages in class?", "Yes. They're free, need no sign-up and can be printed. Please check anything critical against the CAO Handbook."),
    ]
    body = f"""<p class="lead">The 2027 CAO season on one page: dates, the rules students most often get wrong, what your school has to complete, and a checklist to print for class.</p>
<p class="updated">CAO 2027 · Checked {CHECKED} · Independent, not affiliated with the CAO</p>
{key_facts(["<strong>1 February (17:00)</strong> is the cut-off for HEAR, DARE, restricted courses and mature applicants. They must be <strong>registered</strong> by then.",
            "<strong>Restricted courses</strong> can still be added until <strong>1 March</strong> for €10, but only by students who applied on time.",
            "HEAR and DARE documents must be <strong>posted</strong>, not uploaded, and arrive by <strong>10 March (17:00)</strong>.",
            "<strong>The CAO moved on 1 December 2026.</strong> Post to Unit 8, Third Floor, Dockgate, Dock Road, The Docks, Galway, H91 00A9.",
            "<strong>Undergraduate medicine</strong> is scored differently in 2027, so 2026 scores can't be compared."])}
<div class="ad" data-slot="content"></div>
<h2>The year at a glance</h2>
{table(["When", "Students", "You and the school"], [
    ["January", "Apply by 20 January for €35", "DARE and HEAR webinars on 12, 19 and 26 January. Start DARE Section B statements."],
    ["1 February (17:00)", "Normal closing date (€50)", "Check that every HEAR, DARE and restricted-course student has a CAO number"],
    ["5 February to 1 March", "Add restricted courses (€10)", "Remind art, music and other portfolio students"],
    ["1 March (17:00)", "HEAR and DARE online forms close", "Check that DARE students answered <strong>Yes</strong> to Question 1"],
    ["Early March", "Check approved exemptions show in the CAO account", "Follow up any that are missing"],
    ["10 March (17:00)", "Documents must reach the CAO", "Sign and stamp Section B in good time for the post"],
    ["5 May to 1 July", "Change of Mind (free)", "Review course lists before the exams, if you can"],
    ["Late May", "Check and Confirm email", "Ask students to check their exam details and exemptions"],
    ["23 June to 2 July", "HEAR and DARE results, reviews and appeals", "Be available for appeals"],
    ["Early July", "Round A: deferred, mature and access applicants", "–"],
    ["Early August", "Round Zero: includes QQI FET quota places", "PLC students may hear before the Leaving Cert results"],
    ["August (dates to be confirmed)", "Results, then Round 1", "The CAO will publish the schedule once the results date is set"]])}
<h2>The rules students get wrong</h2>
<h3>Adding or changing courses</h3>
{table(["Period", "Cost", "Who needs it"], [
    ["5 November to 1 February", "Free", "Everyone"], ["5 February to 1 March", "€10", "Restricted courses and mature applicants. Most others can wait until May."],
    ["5 May to 1 July", "Free", "Everyone, but normally not for adding restricted courses"]])}
<p><strong>{len(restricted)}</strong> of the {len(C):,} courses in our 2027 list are marked as restricted: {rest}. A restricted course can sometimes be added at Change of Mind if it has exactly the same assessment as one the student applied for on time. They should ask the college first. <a href="portfolio-courses.html">Portfolio, audition and interview courses →</a></p>
<h3>Order of preference</h3>
{lis(["An offer of a third choice still leaves the first and second open in later rounds. It rules out everything below it on that list.",
      "The Level 8 and Level 7/6 lists don't affect each other. A student can be offered a course from each and accept one.",
      "Accepting in Round 1 doesn't block a higher preference later.",
      "A student who wants to defer must <strong>not</strong> accept. They email the college, at least two days before the reply date."])}
<h3>Language exemptions</h3>
<p>A Department of Education exemption from Irish <strong>doesn't carry over</strong> to college entry. Students must apply to each relevant body, and make arrangements again in each year they apply:</p>
{lis(["<strong>NUI</strong>: Irish, third language or both", "<strong>Trinity, UL and Mary Immaculate College</strong>: second-language exemptions, each handled separately"])}
<p>{src("exemptions", "How to apply, from the CAO")}</p>
<h2>HEAR and DARE: what falls to the school</h2>
{table(["", "HEAR", "DARE"], [
    ["<strong>Age</strong>", "Under 23 on 1 January 2027", "Under 23 on 1 January 2027"],
    ["<strong>Student completes</strong>", "HEAR form in the CAO application", "Section A, including Yes to Question 1"],
    ["<strong>School completes</strong>", "Nothing standard. DEIS attendance is one of the criteria.", "Section B, the Educational Impact Statement. Section D for some dyslexia applicants."],
    ["<strong>Evidence</strong>", "Income for all of 2025, and other documents listed in the applicant checklist", "Section C from the right medical professional, or an existing report that meets the rules"],
    ["<strong>Eligible in 2026?</strong>", "Carries forward one year. The form is still needed, but not the documents.", "Carries forward one year. Section A is still needed, but not the documents."]])}
<h3>How HEAR is scored</h3>
<p>Most applicants need an income at or below the limit <strong>and</strong> a score of at least 2.5.</p>
{table(["Criterion", "Score"], [["Medical card or GP visit card in date on 31 December 2026", "1"], ["Parent on a means-tested payment for at least 26 weeks in 2025", "2"], ["Address in a disadvantaged area", "1.5"], ["Address in a very or extremely disadvantaged area", "2.5"], ["Five years completed in a DEIS school", "1.5"], ["Registered homelessness (PASS) between 1 January 2025 and 1 March 2027", "2.5"], ["Priority groups: care-experienced, Traveller, Roma, young parent", "7"]])}
<p class="muted small">Income limits for 2025: €58,470 with fewer than four dependent children, €64,080 with four to seven, and €69,465 for larger families. Add €4,785 for each sibling or parent in full-time further or higher education. The income test doesn't apply to some applicants, including Traveller, Roma and care-experienced applicants.</p>
<h3>Free webinars for school staff</h3>
{table(["Date (14:00 to 15:00)", "Topic"], [["12 January 2027", "Introduction to DARE and HEAR"], ["19 January 2027", "HEAR: application and documents"], ["26 January 2027", "DARE: application and documents"]])}
<p>{src("cpd", "Register with Access College")}. For families, there's a {src("hearnight", "step-by-step HEAR session")} on 28 January at 19:00.</p>
<div class="ad" data-slot="content"></div>
<h2>Using last year's points honestly</h2>
<p>We compared Round 1 points for the <strong>{n:,}</strong> courses on the 2027 list that had a plain points score in both 2025 and 2026:</p>
{lis([f"<strong>{up}</strong> went up, <strong>{down}</strong> went down and {n - up - down} stayed the same.",
      f"<strong>{round(100 * near / n)}%</strong> moved by 20 points or fewer, but <strong>{big}</strong> moved by 50 or more.",
      f"In 2025, <strong>{sum(d > 0 for d in late)}</strong> of {len(late):,} courses finished the season with lower points than in Round 1, so later rounds can matter.",
      f"In 2026, <strong>{rnd}</strong> courses used random selection at the cut-off (*), and <strong>{aqa}</strong> offered a place to every qualified applicant (AQA)."])}
<p class="muted small">Tavion's own count from CAO points lists. It leaves out courses scored with a portfolio, test or interview.</p>
<p><a href="points-changes-2026.html">Biggest points changes in 2026 →</a> · <a href="courses-by-points.html">Courses by points →</a></p>
<h2>What's new for 2027</h2>
{lis(["<strong>Medicine:</strong> Leaving Cert points above 550 now count in full and the HPAT is worth up to 150. <a href='medicine-hpat.html'>The new system explained →</a>",
      "<strong>Course changes:</strong> colleges have changed courses since the printed Handbook. Check the " + ext("https://www.cao.ie/handbook.php?page=changes", "CAO's list of changes") + " and the " + src("alerts", "college alert lists") + ".",
      "<strong>Student costs:</strong> the student contribution is now €2,350 at most, with new grants from September 2027 for families with two or more students. <a href='parents-guide.html'>Details in the parents' guide →</a>"])}
<h2>Checklist for students</h2>
<div class="card">{tick(["I have my CAO number and password saved somewhere safe", "The CAO has an email address that only I use, and I check it", "My name, date of birth and exam details are correct", "I've used both lists: Level 8 and Level 7/6", "My courses are in the order I really want them", "I've checked the entry requirements for every course", "Any restricted course is on my list by 1 February", "I've asked about HEAR, DARE and language exemptions, if they might apply", "I know the portfolio, audition or test dates for my courses", "My family knows that SUSI is a separate application"])}</div>
{PRINT}
<h2>Free tools for class</h2>
{lis([f"<a href='all-courses.html'>All {len(C):,} courses for 2027</a>: {lv(8):,} at Level 8, {lv(7)} at Level 7 and {lv(6)} at Level 6",
      "<a href='./'>Points calculator</a>, with the maths bonus and LCVP", "<a href='what-can-i-get.html'>Course finder</a> by points, county and subject",
      "<a href='careers.html'>Courses by career</a>", "Converters for <a href='qqi-fet.html'>QQI FET</a>, <a href='a-level-cao-points.html'>A-levels</a> and the <a href='ib-cao-points.html'>IB</a>",
      "<a href='parents-guide.html'>Parents' guide</a> to share with families"])}
<h2>From the CAO</h2>
{lis([ext("https://www2.cao.ie/downloads/documents/2027/Applying_to_CAO_2027.pptx", "Applying to CAO 2027 slideshow") + " (PowerPoint)",
      ext("https://www2.cao.ie/downloads/documents/2027/CAOparentspresentation2027.pptx", "Slideshow for parents and guardians") + " (PowerPoint)",
      ext("https://www2.cao.ie/downloads/documents/2027/course_choices_dos_and_donts_2027.pdf", "Course choices: dos and don'ts") + " (PDF)",
      ext("https://www2.cao.ie/downloads/documents/how_offers_are_issued.pdf", "How offers are issued") + " (PDF)",
      ext("https://www.cao.ie/index.php?page=demo", "Demo application") + " to practise with",
      ext("https://www.cao.ie/index.php?page=school_corr&bb=schools", "Schools Message Board") + ", with 2026 points charts and offer statistics"])}
<h2>FAQ</h2>
{faq_html(faqs)}
<p>Spotted a mistake, or want something added? <a href="../contact.html">Tell us</a> and we'll fix it.</p>"""
    b.app.page("guidance-counsellors-guide.html", "CAO 2027 Guide for Guidance Counsellors – Dates, Rules & Checklist",
               "CAO 2027 for guidance counsellors: key dates, restricted courses, HEAR/DARE school tasks and scoring, language exemptions, points trends and a printable student checklist.",
               body, jsonld=[faq_ld(faqs)], crumbs=[("CAO points", "./"), ("Guidance counsellors", None)], h1="CAO 2027 for guidance counsellors",
               sources=("schools", "decemail", "handbook", "dates", "restricted", "exemptions", "hearcrit", "daresteps", "cpd", "alerts", "med", "pts"),
               cross=b.CROSS, priority="0.8", share_text="CAO 2027 for guidance counsellors – dates, rules and a printable checklist:")

def build(b):
    b.app.SRC.update(SRC)
    parents(b); counsellors(b)
