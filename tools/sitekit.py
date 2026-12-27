"""
Shared page shell and helpers for Tavion app builders (welfare, auto-enrolment, ...).
Each app passes its own brand, tabs and footer links; the SEO tags, structured data,
sources box, cross-app links, share buttons and ad slot are the same everywhere.
"""
import datetime, json, os, re, subprocess
from urllib.parse import quote

SITE = "https://tavion.ie/"
TODAY = datetime.date.today()
WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>'
FB_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"/></svg>'

# Every Tavion app, for "Try also" boxes and footers. (icon, name, blurb, path, label)
APPS = {
    "salary": ("💶", "Take-home pay calculator", "Net pay after tax, USC and PRSI – Budget 2027", "salary/", "salary"),
    "welfare": ("🤝", "Social welfare rates 2027", "What you'll get, Christmas Bonus and payment dates", "welfare/", "welfare"),
    "pension": ("🌱", "Auto-enrolment pension calculator", "MyFutureFund: what you pay and what you'll have", "auto-enrolment/", "pension"),
    "mortgage": ("🔑", "How much could I borrow?", "Mortgage, deposit and repayments", "mortgage/", "mortgage"),
    "stamp": ("🧾", "Stamp duty & property tax", "Buying costs and LPT by council", "stamp-duty/", "stamp"),
    "rent": ("🏠", "Rent increase checker", "Is your rent increase legal?", "rent/", "rent"),
    "citizenship": ("🛂", "Citizenship calculator", "When can you apply?", "citizenship/", "citizenship"),
    "cao": ("🎓", "CAO points calculator", "Your points and the courses they get you – 2027", "cao/", "cao"),
    "taxrefund": ("💸", "Am I owed a tax refund?", "Rent, medical, work from home – claim back to 2023", "tax-refund/", "taxrefund"),
    "holidays": ("📅", "Bank holidays 2027 & leave planner", "Turn your annual leave into more days off", "bank-holidays/", "holidays"),
    "solar": ("☀️", "Solar panel calculator", "Payback, SEAI grant and savings for your home", "solar/", "solar"),
    "permit": ("💼", "Work permit salary checker", "Is your pay above the 2026 permit minimum?", "work-permit/", "permit"),
    "pip": ("🦊", "Pip's Star Hunt (kids game)", "Free 20-level game with Pip the Lantern Fox", "pip-game/", "pip"),
}

def eur(n, dp=0):
    return ("−" if n < 0 else "") + "€" + f"{abs(n):,.{dp}f}"

def lis(items):
    return "<ul>" + "".join(f"<li>{i}</li>" for i in items) + "</ul>"

def table(head, rows, cls=""):
    c = f' class="{cls}"' if cls else ""
    return (f'<div class="table-wrap"><table{c}><thead><tr>' + "".join(f"<th>{h}</th>" for h in head) + "</tr></thead><tbody>" +
            "".join("<tr>" + "".join(f"<td>{x}</td>" for x in r) + "</tr>" for r in rows) + "</tbody></table></div>")

def strip(s):
    return re.sub(r"<[^>]+>", "", s).replace("&amp;", "&").strip()

def faq_ld(pairs):
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": strip(q), "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in pairs]}

def faq_html(pairs):
    return "".join(f'<details class="faq"><summary>{q}</summary><div><p>{a}</p></div></details>' for q, a in pairs)

def key_facts(items):
    return '<div class="facts-box"><h2 class="tl">Key facts</h2><ul>' + "".join(f"<li>{i}</li>" for i in items) + "</ul></div>"

def next_card(items, title="Next step"):
    """items: [(title, subtitle, href, label)] – a prominent next-step card (styled by /assets/tavion.js)."""
    return ('<div class="tv-next"><span class="tl">' + title + '</span>' + "".join(
        f'<a href="{h}" data-track="next_step" data-label="{lab}"><span><b>{t}</b>' + (f'<small>{sub}</small>' if sub else '') + '</span><i>→</i></a>'
        for t, sub, h, lab in items if t) + '</div>')

def quick_check(cid, question, options):
    """options: [(button label, answer html)] – a one-tap question with instant answers (no page reload)."""
    btns = "".join(f'<button type="button" data-a="{i}">{lab}</button>' for i, (lab, _) in enumerate(options))
    ans = "".join(f'<div class="tv-ans" data-for="{i}" hidden><p>{a}</p></div>' for i, (_, a) in enumerate(options))
    return f'<div class="tv-check" data-check="{cid}"><p class="q">{question}</p><div class="opts">{btns}</div>{ans}</div>'

def insert_next(body, card):
    """Put the card straight after the Key facts box (or after the lead paragraph)."""
    if not card: return body
    i = body.find('<div class="facts-box">')
    if i >= 0:
        j = body.find("</ul></div>", i)
        if j >= 0: return body[:j + 11] + card + body[j + 11:]
    j = body.find("</p>")
    return body[:j + 4] + card + body[j + 4:] if j >= 0 else card + body

# ---------------------------------------------------------------- partner links (referral / affiliate)
# One small, clearly labelled card per page, only on apps where it's relevant. rel="sponsored" for Google;
# clicks tracked as GA event affiliate_click (label = partner_app).
WISE = "https://wise.com/invite/ilpc/jeanm201"
def _wise(app):
    return ('<div class="card partner"><div class="tl">💸 Sending money home or getting paid from abroad?</div>'
            '<p class="small" style="margin:4px 0 10px">Wise uses the real mid-market exchange rate with a low, upfront fee – usually cheaper than a bank transfer – '
            'and you can hold euro and other currencies in one account.</p>'
            f'<a class="btn" href="{WISE}" target="_blank" rel="sponsored nofollow noopener" data-track="affiliate_click" data-label="wise_{app}">Open a free Wise account ↗</a>'
            '<p class="muted small" style="margin:8px 0 0">Referral link – Tavion may get a reward if you sign up. It doesn’t change the price you pay. '
            '<a href="../editorial-policy.html#partners">How we choose partners</a></p></div>')
PERMITS_GROUP = "https://www.facebook.com/groups/1654910890013938"
def _group(app):
    return ('<div class="card partner"><div class="tl">👥 Join the community: Ireland Work Permits, Stamps &amp; Citizenship</div>'
            '<p class="small" style="margin:4px 0 10px">A free Facebook group where people share real application timelines, ask questions about permits, stamps and citizenship, and help each other. '
            'Every Thursday members post their dates so you can see what to expect.</p>'
            f'<a class="btn" href="{PERMITS_GROUP}" target="_blank" rel="noopener" data-track="community_click" data-label="fb_group_{app}">Join the group on Facebook ↗</a>'
            '<p class="muted small" style="margin:8px 0 0">Run by Tavion. Posts are from members and are general information, not legal advice.</p></div>')
CAO_GROUP = "https://www.facebook.com/groups/1490182719917621"
def _cao_group(app):
    return ('<div class="card partner"><div class="tl">👥 CAO 2027 help group on Facebook</div>'
            '<p class="small" style="margin:4px 0 6px"><span class="cao-cd">CAO 2027 closes 1 February 2027 at 17:00.</span></p>'
            '<p class="small" style="margin:0 0 10px">Free group for Leaving Cert students and parents: ask about points, courses, HEAR/DARE and the CAO form, '
            'get the deadline reminders, and hear from current students what courses are really like.</p>'
            f'<a class="btn" href="{CAO_GROUP}" target="_blank" rel="noopener" data-track="community_click" data-label="fb_cao_group_{app}">Join the CAO group on Facebook ↗</a> '
            f'<a class="btn" href="what-can-i-get.html" data-track="finder_click" data-label="card_{app}">What can I get with my points?</a>'
            '<p class="muted small" style="margin:8px 0 0">Run by Tavion. Members share general information, not official advice: always check cao.ie.</p></div>')
WELFARE_GROUP = "https://www.facebook.com/groups/3072922213041952"
def _welfare_group(app):
    return ('<div class="card partner"><div class="tl">👥 Ask in our free Facebook group: Social Welfare Ireland</div>'
            '<p class="small" style="margin:4px 0 10px">Not sure how this applies to you? Ask in the group – you can post anonymously. '
            'Members share what worked for them, and we post payment date reminders and rate changes.</p>'
            f'<a class="btn" href="{WELFARE_GROUP}" target="_blank" rel="noopener" data-track="community_click" data-label="fb_welfare_group_{app}">Join the group on Facebook ↗</a>'
            '<p class="muted small" style="margin:8px 0 0">Run by Tavion. Members share general information, not official advice: for your own claim, check MyWelfare.ie or your Intreo office.</p></div>')
def _visa_route(app):
    """Course pages: the student-to-work visa route for non-EU students (facts from the citizenship and work-permit pages)."""
    t = lambda href, txt, lab: f'<a href="{href}" data-track="visa_route_click" data-label="{lab}_{app}">{txt}</a>'
    return ('<div class="card partner"><div class="tl">🌍 Studying here from outside the EU? Your visa route after the course</div>'
            '<ol class="small" style="margin:6px 0 8px;padding-left:20px">'
            f'<li><b>Stamp 2 while you study:</b> casual work only, up to 20 hours a week in term and 40 in holidays. These years don’t count towards citizenship. {t("../citizenship/stamp-2.html", "Stamp 2 →", "stamp2")}</li>'
            f'<li><b>Stamp 1G when you graduate:</b> usually 12 months (a possible further 12 for master’s graduates) to work full-time without a permit. This time does count towards citizenship. {t("../citizenship/stamp-1g.html", "Stamp 1G →", "stamp1g")}</li>'
            f'<li><b>A work permit before your 1G ends:</b> recent graduates can qualify at a lower salary, €34,009 for a General Employment Permit or €36,848 for Critical Skills. {t("../work-permit/graduate-rates.html", "Graduate rates →", "grad_rates")}</li>'
            '</ol>'
            f'<a class="btn" href="{PERMITS_GROUP}" target="_blank" rel="noopener" data-track="community_click" data-label="fb_group_visa_{app}">Ask in the work permits group ↗</a> '
            f'<a class="btn" href="../citizenship/" data-track="visa_route_click" data-label="citizenship_{app}">When could I get citizenship?</a>'
            '<p class="muted small" style="margin:8px 0 0">General information from ISD and DETE guidance, not legal advice. Always check irishimmigration.ie.</p></div>')
PARTNERS = {"work-permit": lambda fn: _group("work_permit") + _wise("work_permit"), "citizenship": lambda fn: _group("citizenship") + _wise("citizenship"),
            "rent": lambda fn: _wise("rent") if fn == "index.html" else "",
            "welfare": lambda fn: _welfare_group("welfare_" + fn.replace(".html", "").replace("-", "_")[:40]),
            "cao": lambda fn: _cao_group("cao_" + fn.replace(".html", "").replace("-", "_")[:40])
                    + (_visa_route("cao_" + fn[:5]) if re.match(r"[a-z]{2}\d{3}-", fn) else "")}
def add_partner(body, folder, filename):
    card = PARTNERS.get(folder, lambda fn: "")(filename)
    if not card or filename in ("404.html",): return body
    k = body.find('<div class="cta"')
    return body[:k] + card + body[k:] if k >= 0 else body + card

def engage(body, filename, next_fn=None, checks=None, folder=None):
    """For builders with their own page(): add the next-step card and any quick check to a page body."""
    nx = next_fn(filename) if next_fn else None
    if nx: body = insert_next(body, next_card(nx))
    chk = (checks or {}).get(filename)
    if chk:
        k = body.find('<div class="ad"')
        body = body[:k] + chk + body[k:] if k >= 0 else body + chk
    if folder: body = add_partner(body, folder, filename)
    return body

def node(engine_path, script, q):
    p = subprocess.run(["node", "-e", script, engine_path], input=json.dumps(q), capture_output=True, text=True, encoding="utf-8", check=True)
    return json.loads(p.stdout)

# Pages kept live but noindexed until they're expanded (see tools/data/noindex.txt). Delete a line and rebuild to re-index.
_NI = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "noindex.txt")
NOINDEX = {l.strip() for l in open(_NI, encoding="utf-8") if l.strip() and not l.startswith("#")} if os.path.exists(_NI) else set()

class App:
    def __init__(self, folder, name, logo, brand, theme, tabs, footer_nav, src, cross, share_default, share_intro, label, disclaimer):
        self.folder, self.name, self.logo, self.theme, self.tabs = folder, name, logo, theme, tabs
        self.footer_nav, self.SRC, self.cross, self.share_default, self.share_intro = footer_nav, src, cross, share_default, share_intro
        self.label, self.disclaimer = label, disclaimer
        self.BASE = SITE + folder + "/"
        self.root = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", folder))
        self.files = []

    def sources(self, keys):
        return ('<div class="sources"><h2 class="tl">Sources – check them yourself</h2><ul>' +
                "".join(f'<li><a href="{self.SRC[k][1]}" rel="noopener" target="_blank">{self.SRC[k][0]}</a></li>' for k in keys) + "</ul></div>")

    def try_also(self, keys, overrides=None):
        overrides = overrides or {}
        items = []
        for k in keys:
            icon, t, d, path, lab = APPS[k]
            href = overrides.get(k, "../" + path)
            items.append(f'<a href="{href}" data-track="cross_app" data-label="{lab}"><b>{icon}</b><span><strong>{t}</strong>{d}</span></a>')
        return '<div class="try"><h2 class="tl">Try also</h2><div class="try-grid">' + "".join(items) + "</div></div>"

    def share(self, text, url, label):
        wa = "https://wa.me/?text=" + quote(text + " " + url, safe="")
        fb = "https://www.facebook.com/sharer/sharer.php?u=" + quote(url, safe="")
        return (f'<h2>Share it</h2><p class="muted">{self.share_intro}</p><div class="share">'
                f'<a class="btn wa" data-track="share" data-method="whatsapp" data-label="{label}" target="_blank" rel="noopener" href="{wa}">{WA_SVG}WhatsApp</a>'
                f'<a class="btn fb" data-track="share" data-method="facebook" data-label="{label}" target="_blank" rel="noopener" href="{fb}">{FB_SVG}Facebook</a></div>')

    def page(self, filename, title, desc, body, active=None, jsonld=(), crumbs=None, slot="content", scripts=(), share_text=None, h1=None,
             sources=(), cross=None, cross_over=None, priority="0.6", next=None, noindex=False):
        noindex = noindex or f"{self.folder}/{filename}" in NOINDEX
        body = add_partner(body, self.folder, filename)
        url = self.BASE if filename == "index.html" else self.BASE + filename
        nx = next if next is not None else (self.next_for(filename) if hasattr(self, "next_for") else None)
        if nx: body = insert_next(body, next_card(nx))
        chk = getattr(self, "checks", {}).get(filename)
        if chk:
            k = body.find('<div class="ad"')
            body = body[:k] + chk + body[k:] if k >= 0 else body + chk
        on = ' class="on"'
        tabs = "".join(f'<a href="{href}"{on if label == active else ""}>{label}</a>' for href, label in self.tabs)
        crumb_html = ""
        if crumbs:
            crumb_html = '<nav class="crumbs" aria-label="Breadcrumb">' + " › ".join(f'<a href="{h}">{t}</a>' if h else t for t, h in crumbs) + "</nav>"
            items = [{"@type": "ListItem", "position": i + 1, "name": strip(t), "item": (self.BASE + (h if h not in ("./", None) else "")) if h else url} for i, (t, h) in enumerate(crumbs)]
            jsonld = list(jsonld) + [{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items}]
        jsonld = list(jsonld) + [{"@context": "https://schema.org", "@type": "WebPage", "name": strip(title), "url": url, "description": desc, "inLanguage": "en-IE",
                                  "dateModified": TODAY.isoformat(), "isPartOf": {"@type": "WebSite", "name": "Tavion", "url": SITE},
                                  "publisher": {"@type": "Organization", "name": "Tavion", "url": SITE, "logo": SITE + "images/logo.png"},
                                  "citation": [self.SRC[k][1] for k in sources]}]
        ld = "".join(f'<script type="application/ld+json">{json.dumps(j, ensure_ascii=False)}</script>\n' for j in jsonld)
        extra = "".join(f'<script src="{s}"></script>' for s in scripts)
        others = " · ".join(f'<a href="../{APPS[k][3]}" data-track="cross_app" data-label="{APPS[k][4]}">{APPS[k][0]} {APPS[k][1]}</a>' for k in APPS if k != self.label)
        html = f"""<!doctype html>
<html lang="en-IE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="google-adsense-account" content="ca-pub-1899156597455780">
<script src="/assets/tavion.js"></script>
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="{'noindex, follow' if noindex else 'index, follow, max-snippet:-1, max-image-preview:large'}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Tavion">
<meta property="og:locale" content="en_IE">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{self.BASE}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="{self.theme}">
<link rel="icon" href="../images/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="../images/apple-touch-icon.png">
<link rel="stylesheet" href="css/style.css">
{ld}</head>
<body>
<header class="top">
  <div class="wrap bar"><a class="logo" href="./"><b>{self.logo}</b> {self.name}</a><a class="small" href="../apps/" data-track="apps_click" data-label="{self.label}_header">More Tavion apps</a></div>
  <nav class="tabs" aria-label="Sections"><div class="wrap">{tabs}</div></nav>
</header>
<main class="wrap">
{crumb_html}
{('<h1>' + h1 + '</h1>') if h1 else ''}
{body}
{self.try_also(cross, cross_over) if cross else ''}
{self.sources(sources) if sources else ''}
<div class="ad" data-slot="{slot}"></div>
{self.share(share_text or self.share_default, url, filename.replace(".html", ""))}
</main>
<footer>
  <div class="wrap">
    <nav aria-label="{self.name} pages">{self.footer_nav}</nav>
    <p>Also free from Tavion: {others}</p>
    <p>{self.disclaimer}</p>
    <p>{'' if self.folder == 'pip-game' else f'<a href="{CAO_GROUP if self.folder == "cao" else WELFARE_GROUP if self.folder == "welfare" else PERMITS_GROUP}" target="_blank" rel="noopener" data-track="community_click" data-label="{"fb_cao_group_footer" if self.folder == "cao" else "fb_welfare_group_footer" if self.folder == "welfare" else "fb_group_footer"}">👥 Facebook community</a> · '}<a href="../about.html">About</a> · <a href="../contact.html">Contact</a> · <a href="../editorial-policy.html">Editorial policy</a> · <a href="../privacy.html">Privacy &amp; cookies</a> · <a href="../apps/" data-track="apps_click" data-label="{self.label}_footer">More free apps from Tavion</a></p>
  </div>
</footer>
<script src="js/site.js"></script>{extra}
</body>
</html>
"""
        os.makedirs(self.root, exist_ok=True)
        with open(os.path.join(self.root, filename), "w", encoding="utf-8", newline="\n") as f:
            f.write(html)
        if not noindex: self.files.append((filename, priority))

    def update_sitemap(self):
        path = os.path.join(os.path.dirname(self.root), "sitemap.xml")
        xml = open(path, encoding="utf-8").read()
        xml = re.sub(r"\s*<url><loc>https://tavion\.ie/" + re.escape(self.folder) + r"/[^<]*</loc>.*?</url>", "", xml)
        xml = xml.replace("\n</urlset>", "".join(f'\n  <url><loc>{self.BASE}{"" if fn == "index.html" else fn}</loc><lastmod>{TODAY.isoformat()}</lastmod><priority>{pr}</priority></url>'
                                                 for fn, pr in self.files) + "\n</urlset>")
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            f.write(xml)
        import sitemap_dates; sitemap_dates.run()

    def update_llms(self, app_line, section_title, facts_md):
        path = os.path.join(os.path.dirname(self.root), "llms.txt")
        txt = open(path, encoding="utf-8").read()
        name = re.match(r"- \[([^\]]+)\]", app_line).group(1)
        txt = re.sub(r"\n- \[" + re.escape(name) + r"\][^\n]*", "", txt)
        txt = re.sub(r"\n## " + re.escape(section_title) + r"\n.*?(?=\n## |\Z)", "", txt, flags=re.S)
        txt = re.sub(r"(\n- \[Irish Citizenship Calculator\][^\n]*)", lambda m: m.group(1) + "\n" + app_line, txt, count=1)
        txt = txt.replace("\n## Optional", f"\n## {section_title}\n\n{facts_md.strip()}\n\n## Optional", 1)
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            f.write(txt)

def og_image(path, badge, line1, line2, sub1, sub2, url, accent, badge_rgb, tint):
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        return
    W, H = 1200, 630
    im = Image.new("RGB", (W, H), (11, 15, 25)); d = ImageDraw.Draw(im)
    for i in range(H):
        a = max(0, 1 - i / 520); d.line([(0, i), (W, i)], fill=(int(11 + tint[0] * a), int(15 + tint[1] * a), int(25 + tint[2] * a)))
    def font(size, bold=True):
        for n in (["seguisb.ttf", "segoeuib.ttf", "arialbd.ttf"] if bold else ["segoeui.ttf", "arial.ttf"]):
            try:
                return ImageFont.truetype(n, size)
            except OSError:
                continue
        return ImageFont.load_default()
    w = d.textlength(badge, font=font(28)) + 44
    d.rounded_rectangle([70, 70, 70 + w, 116], 23, fill=badge_rgb); d.text((92, 78), badge, font=font(28), fill=(255, 255, 255))
    d.text((70, 160), line1, font=font(88), fill=(241, 245, 249)); d.text((70, 262), line2, font=font(88), fill=accent)
    d.text((70, 400), sub1, font=font(40, False), fill=(148, 163, 184)); d.text((70, 452), sub2, font=font(40, False), fill=(148, 163, 184))
    d.text((70, 545), url, font=font(32), fill=(56, 189, 248))
    im.save(path, optimize=True)
