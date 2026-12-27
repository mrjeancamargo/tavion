"""
One-off migration: moves the apps list from the home page to /apps/ and repoints "all apps" links.

Safe to run again: re-run it after merging newer changes from main, so apps/index.html is made
from the latest apps home page and any newly built page gets the new links.

    python tools/move_apps_home.py [git-ref-holding-the-old-home-page]    (default: origin/main)
"""
import os, re, subprocess, sys

REPO = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
REF = sys.argv[1] if len(sys.argv) > 1 else "origin/main"

def rd(p):
    with open(os.path.join(REPO, p), encoding="utf-8", newline="") as f: return f.read()

def wr(p, s):
    p = os.path.join(REPO, p)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8", newline="") as f: f.write(s)

def build_apps_page():
    h = subprocess.run(["git", "show", REF + ":index.html"], cwd=REPO, capture_output=True, check=True).stdout.decode("utf-8").replace("\r\n", "\n")
    if 'id="apps"' not in h: sys.exit(REF + ":index.html is not the old apps home page")

    def sub(old, new, count=1):
        nonlocal h
        if h.count(old) < 1: sys.exit("Not found in old home page: " + old[:80])
        h = h.replace(old, new) if count == 0 else h.replace(old, new, count)

    # Relative links and images now sit one folder deeper.
    h = re.sub(r'(href|src)="(?!https?:|mailto:|tel:|/|#|\./|\.\./)([^"]+)"', r'\1="../\2"', h)
    sub('href="https://tavion.ie/">', 'href="https://tavion.ie/apps/">')          # canonical
    sub('content="https://tavion.ie/">', 'content="https://tavion.ie/apps/">')    # og:url
    sub('var url = "https://tavion.ie/";', 'var url = "https://tavion.ie/apps/";')
    sub('<title>Tavion – Free Apps for Everyday Life in Ireland</title>', '<title>Tavion Apps – Free Apps for Everyday Life in Ireland</title>')
    # The Organization data belongs to the home page now.
    h, n = re.subn(r'<script type="application/ld\+json">\{"@context":"https://schema.org","@type":"Organization".*?</script>\n', "", h)
    if n != 1: sys.exit("Organization data not found")
    # Menu
    h, n = re.subn(r'<a class="brand" href="\./">(.*?)TAVION</a>', r'<a class="brand" href="./">\1TAVION <span class="sub">Apps</span></a>', h)
    if n != 1: sys.exit("Brand link not found")
    sub("  .links { display: flex;", "  .brand .sub { color: var(--accent); font-weight: 600; letter-spacing: 0; }\n  .links { display: flex;")
    h, n = re.subn(r'<div class="links">.*?</div>', '<div class="links">\n      <a href="#apps" class="hide-sm">All apps</a>\n      <a href="../" data-track="home_click" data-label="apps_nav" style="white-space:nowrap">Business</a>\n    </div>', h, count=1, flags=re.S)
    # No service pitch on the apps page: the business link in the menu is enough.
    h, n = re.subn(r'  <section>\n    <div class="wrap">\n      <div class="svc">.*?</section>\n\n', "", h, flags=re.S)
    if n != 1: sys.exit("Services strip not found")
    h, n = re.subn(r"  /\* Services strip \*/\n.*?\n\n", "", h, flags=re.S)
    h = h.replace('data-label="home_hero"', 'data-label="apps_hero"').replace('data-label="home"', 'data-label="apps"').replace('data-label="tavion_home"', 'data-label="tavion_apps"')
    # Same font as the business pages.
    h, n = re.subn(r'https://fonts\.googleapis\.com/css2\?[^"]+', 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap', h)
    if n != 1: sys.exit("Font link not found")
    h = h.replace('Syne, "DM Sans"', '"Plus Jakarta Sans"').replace('"DM Sans"', '"Plus Jakarta Sans"').replace('Syne', '"Plus Jakarta Sans"')
    wr("apps/index.html", h)

LINK = re.compile(r'(<a [^>]*?href=")((?:\.\./)+)("[^>]*>(?:More (?:free apps from Tavion|Tavion apps)|Mais apps[^<]*)</a>)')

def repoint_links():
    pages = links = 0
    for d, ds, fs in os.walk(REPO):
        ds[:] = [x for x in ds if x not in (".git", ".vs", ".vscode", "node_modules")]
        top = os.path.relpath(d, REPO).split(os.sep)[0]
        for f in fs:
            if not (f.endswith(".html") or (top == "tools" and f.endswith((".py", ".js")))): continue
            p = os.path.join(d, f)
            if os.path.abspath(p) == os.path.abspath(__file__): continue
            s = rd(p)
            s2, n = LINK.subn(r"\1\2apps/\3", s)
            if n: wr(p, s2); pages += 1; links += n
    print(f"links repointed: {links} in {pages} files")

build_apps_page()
repoint_links()
