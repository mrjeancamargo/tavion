"""Builds tavion.ie/pip-game/ – "Pip's Star Hunt", a free touch game with Pip the Lantern Fox (20 levels).
Run: python tools/build_pip.py   (then python tools/build_permit.py last, so llms.txt keeps every section)
"""
import os
from sitekit import App, faq_ld, faq_html, og_image

YT = "https://www.youtube.com/@PipLanternFox"
TABS = [("./", "Play")]
FOOT = '<a href="./">Play Pip\'s Star Hunt</a><a href="' + YT + '" target="_blank" rel="noopener" data-track="youtube_click" data-label="footer">Pip on YouTube</a>'
SRC = {}
app = App("pip-game", "Pip's Star Hunt", "🦊", None, "#2a1f5c", TABS, FOOT, SRC, None,
          "Free kids game: help Pip the Lantern Fox find the fallen stars 🦊⭐ 20 levels, works on any phone:",
          "Know a little explorer who'd love it? Send it to their parents.", "pip",
          "A free game from <a href='../'>Tavion</a>. No sign-up, no in-app purchases. Game progress is saved only on this device. "
          f"Pip the Lantern Fox videos are on <a href='{YT}' target='_blank' rel='noopener'>YouTube</a>.")

FAQ = [
    ("Is Pip's Star Hunt free?", "Yes. It's free to play in your browser, with no sign-up, no download and no in-app purchases. There are ads on the page around the game, never inside it."),
    ("What age is the game for?", "It's made for little explorers of about 3 to 7 playing with a grown-up, but anyone can play. There's no way to lose: every level ends when Pip has found all her stars, and the 1–3 star rating only shows how quickly."),
    ("How do you play on a phone or tablet?", "Tap or drag your finger where Pip should go. She walks there and her lantern lights up the dark. Touch each glowing star to collect it. On a computer you can click, or use the arrow keys."),
    ("Is my child's progress saved?", "Only on this device, in the browser's own storage. Nothing is sent to us or stored on a server, so there's no account. Clearing your browser data, or using a different phone, starts again from level 1."),
    ("What are the sleepy clouds?", "From level 8, sleepy clouds drift across the meadow. If Pip bumps into one, her lantern dims for a moment. It's not a fail, it just makes the stars harder to see."),
    ("Who is Pip the Lantern Fox?", f"Pip is a curious little fox with a teal scarf and a glowing paper lantern on the tip of her tail. She has her own short videos on YouTube: <a href='{YT}' target='_blank' rel='noopener' data-track='youtube_click' data-label='faq'>Pip the Lantern Fox</a>."),
]

STAGE = f"""<div class="pip-stage" id="pipStage">
  <canvas id="pipCanvas" aria-label="Pip's Star Hunt game area"></canvas>
  <div class="pip-hud" id="pipHud" hidden>
    <span class="pill" id="hudLevel">Level 1</span><span class="pill" id="hudStars">⭐ 0 / 3</span>
    <span class="sp"></span>
    <button type="button" data-act="mute" aria-label="Sound on or off">🔊</button>
    <button type="button" data-act="pause" aria-label="Pause">⏸</button>
  </div>
  <div class="pip-ov" id="ovStart">
    <div class="ov-card">
      <div class="ov-fox" aria-hidden="true">🦊🏮</div>
      <h2>Pip's Star Hunt</h2>
      <p>The stars fell into the dark meadow! Help Pip light the way with her lantern and find them all.</p>
      <button type="button" class="big" data-act="play" id="startContinue">▶ Play</button>
      <div class="row"><button type="button" data-act="levels">Levels</button><button type="button" data-act="mute" aria-label="Sound on or off">🔊</button></div>
      <a class="yt" href="{YT}" target="_blank" rel="noopener" data-track="youtube_click" data-label="start_screen">▶ Watch Pip on YouTube</a>
    </div>
  </div>
  <div class="pip-ov" id="ovLevels" hidden>
    <div class="ov-card wide">
      <h2>Choose a level</h2><p class="tot" id="lvTotal"></p>
      <div class="lv-grid" id="lvGrid"></div>
      <div class="row"><button type="button" data-act="home">◀ Back</button><button type="button" data-act="reset" class="ghost">Start again</button></div>
    </div>
  </div>
  <div class="pip-ov" id="ovDone" hidden>
    <div class="ov-card">
      <h2 id="doneTitle">Level complete!</h2>
      <div class="rate" id="doneRate"></div><p class="muted-l" id="doneTime"></p>
      <p>Ooh! Pip's lantern found every star!</p>
      <button type="button" class="big" data-act="next">Next level ▶</button>
      <div class="row"><button type="button" data-act="again">↻ Again</button><button type="button" data-act="levels">Levels</button></div>
    </div>
  </div>
  <div class="pip-ov" id="ovPause" hidden>
    <div class="ov-card">
      <h2>Paused</h2>
      <button type="button" class="big" data-act="resume">▶ Keep playing</button>
      <div class="row"><button type="button" data-act="levels">Levels</button><button type="button" data-act="mute" aria-label="Sound on or off">🔊</button></div>
    </div>
  </div>
  <div class="pip-ov" id="ovEnd" hidden>
    <div class="ov-card">
      <div class="ov-fox" aria-hidden="true">🌟🦊🌟</div>
      <h2>You found every star!</h2>
      <p>All 20 levels done. Total: <b id="endStars"></b> ★</p>
      <p>Lantern off. Sweet dreams, explorers.</p>
      <a class="big yt" href="{YT}" target="_blank" rel="noopener" data-track="youtube_click" data-label="end_screen">▶ Watch more Pip on YouTube</a>
      <div class="row"><button type="button" data-act="levels">Levels</button><button type="button" data-act="home">Home</button></div>
    </div>
  </div>
</div>"""

BODY = f"""<script>/* family game: non-personalised ads, no ad-personalisation signals */(window.adsbygoogle = window.adsbygoogle || []).requestNonPersonalizedAds = 1; if (window.gtag) gtag("set", "allow_ad_personalization_signals", false);</script>
<p class="lead">A free, gentle game for little explorers: tap where Pip should go, light up the dark meadow with her lantern and find every fallen star. 20 levels, made for phones and tablets.</p>
{STAGE}
<div class="ad" data-slot="game"></div>
<div class="pip-yt">
  <div><b>🦊 Meet Pip on YouTube</b><p>Short, calm videos with Pip the Lantern Fox: animal sounds, cozy night adventures and songs.</p></div>
  <a class="btn" href="{YT}" target="_blank" rel="noopener" data-track="youtube_click" data-label="page_card">Watch on YouTube ↗</a>
</div>
<h2>How to play</h2>
<ul>
<li><b>Tap or drag</b> where Pip should walk. Her lantern lights the way.</li>
<li><b>Find the stars.</b> They twinkle faintly in the dark, so look closely. Touch one to collect it.</li>
<li><b>Bushes and rocks</b> block the path from level 4, so walk around them.</li>
<li><b>Sleepy clouds</b> drift by from level 8. Bump one and the lantern dims for a moment.</li>
<li><b>Wandering stars</b> start moving from level 12, and the lantern gets a little smaller each level.</li>
<li>Find all the stars quickly for <b>3 ★</b>. You can always play a level again.</li>
</ul>
<h2>For parents</h2>
<ul>
<li>No sign-up, no download, no chat and no in-app purchases.</li>
<li>Progress is saved only in this browser on this device. Nothing is sent to a server.</li>
<li>There's no way to lose and no timer on screen, so it stays calm.</li>
<li>Ads appear only on the page below and around the game, never inside it or over the buttons.</li>
<li>Sound can be switched off with the 🔊 button.</li>
</ul>
<h2>Questions</h2>{faq_html(FAQ)}"""

def build():
    ld = {"@context": "https://schema.org", "@type": "VideoGame", "name": "Pip's Star Hunt", "url": app.BASE, "genre": ["Educational", "Casual"],
          "gamePlatform": ["Web browser", "Mobile"], "applicationCategory": "Game", "operatingSystem": "Any", "isAccessibleForFree": True,
          "audience": {"@type": "PeopleAudience", "suggestedMinAge": 3},
          "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"},
          "description": "A free touch game: guide Pip the Lantern Fox with your finger, light the dark meadow with her lantern and find the fallen stars. 20 levels."}
    app.page("index.html", "Pip's Star Hunt – Free Kids Game with Pip the Lantern Fox (20 Levels)",
             "Free kids game for phones and tablets: help Pip the Lantern Fox find the fallen stars in the dark meadow. 20 gentle levels, no sign-up, no download.",
             BODY, jsonld=[ld, faq_ld(FAQ)], scripts=["js/game.js"], priority="0.7", h1="Pip's Star Hunt 🦊⭐",
             share_text="Free kids game: help Pip the Lantern Fox find the fallen stars 🦊⭐")
    og_image(os.path.join(app.root, "og.png"), "FREE KIDS GAME", "Pip's Star Hunt", "20 levels", "Light the dark with Pip's lantern", "and find every fallen star",
             "tavion.ie/pip-game", (255, 201, 60), (31, 181, 168), (40, 30, 90))
    app.update_sitemap()
    app.update_llms("- [Pip's Star Hunt](https://tavion.ie/pip-game/): free 20-level touch game for young children with Pip the Lantern Fox; no sign-up, progress saved on the device only.",
                    "Pip's Star Hunt: key facts",
                    "- Free browser game, 20 levels, for phones, tablets and computers (tap, drag, click or arrow keys).\n- No sign-up or purchases; progress is stored only in the device's browser storage.\n- Pip the Lantern Fox videos: " + YT)
    print("Built pip-game")

if __name__ == "__main__":
    build()
