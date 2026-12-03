"""Runde 3, Teil 2: Übersetzungen, Stile, Skripte anhängen (einmalig)."""
from pathlib import Path
N = Path(__file__).parent.parent

def anhaengen(name, text):
    p = N / name
    s = p.read_text(encoding="utf-8")
    assert "Runde 3" not in s, name + " schon gepatcht"
    p.write_text(s.rstrip("\n") + "\n" + text, encoding="utf-8")

anhaengen("translations.js", """
/* Runde 3: Preise */
Object.assign(TRANSLATIONS.de, {
  'pb-empfohlen':'Empfohlen',
  'pa-eyebrow':'Ablauf','pa-title':'So kommen Sie zu Ihrem <em>Termin</em>',
  'pa-t1':'Anfrage','pa-d1':'Per Formular, Telefon oder WhatsApp — ganz unverbindlich.',
  'pa-t2':'Termin nach Wunsch','pa-d2':'In der Praxis oder bei Ihnen zuhause, auf Wunsch auch zu späten Uhrzeiten und an Wochenenden.',
  'pa-t3':'Honorarnote','pa-d3':'Die Verrechnung erfolgt als Wahltherapie. Eine teilweise Rückerstattung durch die Krankenkasse ist je nach Versicherung und Verordnung möglich.'
});
Object.assign(TRANSLATIONS.en, {
  'pb-empfohlen':'Recommended',
  'pa-eyebrow':'How it works','pa-title':'How to get your <em>appointment</em>',
  'pa-t1':'Enquiry','pa-d1':'By form, phone or WhatsApp — completely non-binding.',
  'pa-t2':'Appointment on request','pa-d2':'At the practice or at your home, and on request also at late hours and at weekends.',
  'pa-t3':'Invoice','pa-d3':'Billing is done as private (elective) therapy. Partial reimbursement by your health insurance may be possible, depending on your insurance and referral.'
});
""")

anhaengen("t-musik.js", """
/* Runde 3: Beschwerdebilder, Ablauf */
Object.assign(TRANSLATIONS.de, {
  'mc1-t':'Überlastung','mc1-d':'Sehnenreizungen an Hand, Unterarm und Schulter',
  'mc2-t':'Dysbalancen','mc2-d':'Muskulär im Nacken- und Rückenbereich',
  'mc3-t':'Druckstellen','mc3-d':'Nervenirritationen an Kinn und Schulter, etwa bei Geige oder Bratsche',
  'mc4-t':'Koordination','mc4-d':'In selteneren Fällen musikerspezifische Dystonie',
  'mab-eyebrow':'Ablauf der Therapie',
  'mab-t1':'Untersuchung','mab-d1':'Nicht nur die schmerzende Stelle, sondern das gesamte Bewegungsmuster beim Musizieren – wenn möglich direkt mit Ihrem Instrument.',
  'mab-t2':'Behandlungsplan','mab-d2':'Individuell abgestimmt – mit dem Ziel eines nachhaltigen, beschwerdefreien Wegs zurück zum Instrument.',
  'mab-t3':'Aufwärmen & Vorbeugen','mab-d3':'Strategien zum Aufwärmen, Regenerieren und Vorbeugen, die sich realistisch in Ihren musikalischen Alltag integrieren lassen.'
});
Object.assign(TRANSLATIONS.en, {
  'mc1-t':'Overuse','mc1-d':'Tendon irritation in the hand, forearm and shoulder',
  'mc2-t':'Imbalances','mc2-d':'Muscular, in the neck and back',
  'mc3-t':'Pressure points','mc3-d':'Nerve irritation at the chin and shoulder, for example when playing violin or viola',
  'mc4-t':'Coordination','mc4-d':'In rarer cases, musician-specific dystonia',
  'mab-eyebrow':'How therapy works',
  'mab-t1':'Examination','mab-d1':'Not just the painful spot, but the whole movement pattern while playing – where possible directly with your own instrument.',
  'mab-t2':'Treatment plan','mab-d2':'Tailored to you – aiming for a lasting, pain-free way back to your instrument.',
  'mab-t3':'Warming up & prevention','mab-d3':'Strategies for warming up, recovering and preventing issues that fit realistically into your musical everyday life.'
});
""")

anhaengen("design.css", """
/* ══ Runde 3: Preise + Musikergesundheit ═══════════════════════════════ */
@property --p{syntax:"<number>";initial-value:0;inherits:true;}

/* Preise */
.pb{position:relative;}
.pb-kopf{display:flex;align-items:center;gap:16px;margin-bottom:26px;}
.pb-kopf .pb-sub{margin:4px 0 0;}
.pb-ico{flex:none;display:flex;align-items:center;justify-content:center;width:52px;height:52px;border:1px solid var(--rule);border-radius:50%;color:var(--accent);background:rgba(255,253,248,0.6);transition:transform .5s var(--ease),background .35s,color .35s;}
.pb-ico svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;}
.pb:hover .pb-ico{transform:rotate(-8deg) scale(1.06);background:var(--accent);color:#fff;border-color:var(--accent);}
.pb.featured .pb-ico{border-color:rgba(246,242,234,0.28);color:#8FC3B5;background:rgba(246,242,234,0.06);}
.pb.featured:hover .pb-ico{background:#8FC3B5;color:var(--ink);border-color:#8FC3B5;}
.pb .pb-badge{position:absolute;top:26px;right:28px;margin:0;}
.pb.featured{box-shadow:0 34px 60px -34px rgba(22,24,29,0.7);}
.pb.featured::after{content:"";position:absolute;left:0;right:0;top:0;height:3px;z-index:2;background:linear-gradient(90deg,#8FC3B5,var(--accent2),#8FC3B5);}
.pb li{position:relative;align-items:center;gap:16px;transition:padding .4s var(--ease),background .3s;}
.pb li .dur{margin-right:auto;}
.pb li:hover{padding-left:10px;padding-right:10px;margin:0 -10px;background:var(--accent-soft);border-radius:12px;border-top-color:transparent;}
.pb.featured li:hover{background:rgba(246,242,234,0.08);}
.uhr{--p:0;flex:none;position:relative;width:26px;height:26px;border-radius:50%;background:conic-gradient(var(--accent) calc(var(--m) / 60 * 360deg * var(--p)),var(--rule) 0);transition:--p 1.1s var(--ease) .25s;}
.uhr::after{content:"";position:absolute;inset:5px;border-radius:50%;background:var(--card);}
.pb.featured .uhr{background:conic-gradient(#8FC3B5 calc(var(--m) / 60 * 360deg * var(--p)),rgba(246,242,234,0.2) 0);}
.pb.featured .uhr::after{background:var(--ink);}
.pb.visible .uhr{--p:1;}
.pb.breit{align-items:center;}
.pb.breit .pb-kopf{margin-bottom:0;}

/* Ablauf in Schritten (Preise + Musikergesundheit) */
.ablauf{background:var(--paper2);}
.schritte{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);gap:0;counter-reset:s;position:relative;}
.schritt{position:relative;padding:34px 34px 0 0;}
.schritt::before{content:"";position:absolute;left:0;right:0;top:0;height:1px;background:var(--ink);}
.schritt::after{content:"";position:absolute;left:0;top:-4px;width:9px;height:9px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 5px var(--accent-soft);}
.s-nr{display:block;font-family:var(--head);font-size:44px;line-height:1;color:var(--accent);opacity:.5;margin-bottom:16px;transition:opacity .3s;}
.schritt:hover .s-nr{opacity:1;}
.schritt h3{font-family:var(--head);font-weight:400;font-size:26px;line-height:1.2;margin-bottom:10px;}
.schritt p{font-family:var(--serif);font-size:16.5px;line-height:1.7;color:var(--ink2);max-width:34ch;}
@media(max-width:860px){.schritte{grid-template-columns:1fr;gap:6px;}.schritt{padding:28px 0 22px 0;}}

/* Musikergesundheit */
.page-head.musik::before{content:"";position:absolute;left:0;right:0;bottom:34px;height:56px;z-index:0;pointer-events:none;background:repeating-linear-gradient(to bottom,var(--rule) 0,var(--rule) 1px,transparent 1px,transparent 14px);-webkit-mask-image:linear-gradient(to right,transparent,#000 25%,#000 75%,transparent);mask-image:linear-gradient(to right,transparent,#000 25%,#000 75%,transparent);}
.mg-h{display:flex;flex-direction:column;gap:12px;position:sticky;top:104px;align-self:start;}
.mg-nr{font-family:var(--head);font-size:15px;letter-spacing:0.18em;color:var(--accent);}
.mg-nr::after{content:"";display:inline-block;width:34px;height:1px;margin-left:12px;background:var(--accent);opacity:.5;vertical-align:middle;}
.mcs{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:30px;}
.mc{padding:22px 22px 20px;border-radius:18px;background:var(--card);border:1px solid var(--rule2);transition:transform .45s var(--ease),box-shadow .45s;}
.mc:hover{transform:translateY(-4px);box-shadow:0 22px 40px -28px rgba(22,24,29,0.4);}
.mc-ico{display:flex;align-items:center;justify-content:center;width:42px;height:42px;margin-bottom:14px;border-radius:12px;background:var(--accent-bg);color:var(--accent);transition:background .35s,color .35s;}
.mc:hover .mc-ico{background:var(--accent);color:#fff;}
.mc-ico svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;}
.mc h3{font-family:var(--head);font-weight:400;font-size:21px;line-height:1.2;margin-bottom:6px;}
.mc p{font-family:var(--ui);font-size:14.5px;line-height:1.55;color:var(--muted);}
.mg-zitat{position:relative;overflow:hidden;background:var(--ink);color:var(--paper);padding:56px 56px 46px;}
.mg-zitat::before{content:"\\201C";position:absolute;left:34px;top:-26px;font-family:var(--head);font-size:230px;line-height:1;color:#8FC3B5;opacity:.16;}
.mg-zitat .eyebrow{color:#8FC3B5;}
.mg-zitat .eyebrow::after{background:#8FC3B5;}
.mg-zitat p{position:relative;color:var(--paper);}
.mz-wer{display:flex;align-items:center;gap:14px;margin-top:30px;padding-top:24px;border-top:1px solid rgba(246,242,234,0.16);font-size:12.5px;letter-spacing:0.18em;text-transform:uppercase;color:rgba(246,242,234,0.75);}
.mz-wer img{width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid rgba(143,195,181,0.7);}
.mab{margin:90px 0 0;}
.mab .schritte{margin-top:8px;}
.mg-band-bild{overflow:hidden;}
.mg-band-bild img{top:-6%;height:112%;will-change:transform;}
@media(max-width:860px){.mg-h{position:static;}.mcs{grid-template-columns:1fr;}.mg-zitat{padding:40px 26px 32px;}.mab{margin-top:56px;}.page-head.musik::before{bottom:14px;}}
@media(prefers-reduced-motion:reduce){.uhr{--p:1;transition:none;}}
""")

# Parallaxe auch für das Band-Foto
p = N / "site.js"; s = p.read_text(encoding="utf-8")
a = "  const bild = document.querySelector('.teaser-bild img'); if(!bild || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;\n  const box = bild.parentNode; let tick = false;\n  function upd(){ tick = false; const r = box.getBoundingClientRect(), vh = window.innerHeight; if(r.bottom < 0 || r.top > vh) return; const p = (r.top + r.height / 2 - vh / 2) / vh; bild.style.transform = 'translateY(' + (p * -44).toFixed(1) + 'px)'; }\n"
assert a in s
b = "  const bilder = document.querySelectorAll('.teaser-bild img,.mg-band-bild img'); if(!bilder.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;\n  let tick = false;\n  function upd(){ tick = false; bilder.forEach(bild => { const r = bild.parentNode.getBoundingClientRect(), vh = window.innerHeight; if(r.bottom < 0 || r.top > vh) return; const p = (r.top + r.height / 2 - vh / 2) / vh; bild.style.transform = 'translateY(' + (p * -44).toFixed(1) + 'px)'; }); }\n"
s = s.replace(a, b)
s += """

// ══ Preise: Zähler (Runde 3) ═════════════════════════════════════════
(function(){
  const preise = document.querySelectorAll('.pb .price'); if(!preise.length || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver(es => es.forEach(x => {
    if(!x.isIntersecting) return; io.unobserve(x.target);
    const el = x.target, m = el.textContent.match(/^(\\d+)(,– €)$/); if(!m) return;
    const ziel = +m[1], t0 = performance.now();
    (function tick(now){ const k = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(ziel * e) + m[2]; if(k < 1) requestAnimationFrame(tick); })(t0);
  }), {threshold:0.6});
  preise.forEach(e => io.observe(e));
})();
"""
p.write_text(s, encoding="utf-8")
print("ok")
