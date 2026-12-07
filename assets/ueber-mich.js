const leistungData = {
  "Physiotherapie": {
    "title": "Physiotherapie",
    "paragraphs": [
      "In der Physiotherapie beschäftigen wir uns gemeinsam mit Ihren gesundheitlichen Themen, Beschwerden oder körperlichen Einschränkungen — oder arbeiten ganz präventiv daran, Probleme frühzeitig zu vermeiden.",
      "Zu Beginn entsteht ein ausführliches Bild Ihrer aktuellen Situation, Ihrer Ziele und Ihres Alltags. Darauf aufbauend kommen individuelle und evidenzbasierte Techniken zum Einsatz, um Beweglichkeit, Belastbarkeit und Wohlbefinden nachhaltig zu verbessern."
    ]
  },
  "Motivational Interviewing": {
    "title": "Motivational Interviewing",
    "paragraphs": [
      "Veränderung ist oft einfacher, wenn sie gemeinsam entsteht. In motivierenden Gesprächen geht es darum, persönliche Ziele, Hindernisse und Möglichkeiten besser zu verstehen.",
      "Statt starrer Vorgaben entwickeln wir gemeinsam realistische Strategien, die zu Ihrem Alltag passen und langfristig umsetzbar sind. So entsteht eine aktive Zusammenarbeit, bei der Sie selbst ein wichtiger Teil des Therapieerfolgs werden."
    ]
  },
  "Mikronährstoffe": {
    "title": "Mikronährstoffe",
    "paragraphs": [
      "Im Rahmen meiner zusätzlichen Ausbildung im Bereich Mikronährstoffe fließt auch ernährungs- und lebensstilbezogenes Wissen in die Therapie mit ein.",
      "Dabei geht es nicht um das Erstellen medizinischer Diagnosen oder das Verschreiben von Präparaten, sondern um ein erweitertes Verständnis dafür, wie Faktoren wie Ernährung, Regeneration, Belastung oder Alltag den Körper beeinflussen können.",
      "Dieses Wissen kann dabei helfen, Zusammenhänge besser einzuordnen und die physiotherapeutische Betreuung noch individueller und ganzheitlicher zu gestalten."
    ]
  },
  "Hausbesuche": {
    "title": "Hausbesuche",
    "paragraphs": [
      "Manche Situationen machen den Weg in eine Praxis schwierig oder unnötig stressig. Deshalb können Behandlungen auch direkt bei Ihnen zuhause stattfinden.",
      "Hausbesuche ermöglichen eine besonders persönliche Betreuung in gewohnter Umgebung und schaffen gleichzeitig mehr Flexibilität und Komfort im Alltag."
    ]
  },
  "Betriebliche": {
    "title": "Betriebliche Gesundheitsprävention",
    "paragraphs": [
      "Im Rahmen der betrieblichen Gesundheitsprävention beschäftigen wir uns mit den körperlichen und gesundheitlichen Herausforderungen des Arbeitsalltags.",
      "Gemeinsam analysieren wir Belastungen, Bewegungsmuster und mögliche Risikofaktoren im Unternehmen. Durch Workshops, aktive Bewegungseinheiten, ergonomische Inputs und praktische Strategien entstehen Lösungen, die einfach umsetzbar sind.",
      "Langfristig können diese Maßnahmen zu mehr Gesundheit, Leistungsfähigkeit und Wohlbefinden im Berufsalltag beitragen."
    ]
  }
}
const leistungDataEN = {
  "Physiotherapie": {
    "title": "Physiotherapy & Exercise Therapy",
    "paragraphs": [
      "In physiotherapy, we work together on your health concerns, physical limitations, or ongoing complaints — or take a proactive approach to help prevent problems before they arise.",
      "The process begins with a thorough understanding of your current situation, your goals, and the demands of your everyday life. Based on this, individualised and evidence-based treatment strategies are used to sustainably improve mobility, resilience, and overall wellbeing."
    ]
  },
  "Motivational Interviewing": {
    "title": "Motivational Interviewing",
    "paragraphs": [
      "Change is often easier when it is developed together. Through collaborative and motivating conversations, we explore personal goals, obstacles, and opportunities in greater depth.",
      "Rather than relying on rigid instructions, we develop realistic strategies that fit your lifestyle and can be maintained over the long term.",
      "This creates an active partnership in which you become an important part of the therapeutic process and its success."
    ]
  },
  "Mikronährstoffe": {
    "title": "Micronutrients",
    "paragraphs": [
      "As part of my additional training in micronutrients, nutritional and lifestyle-related knowledge can also be incorporated into the therapeutic process.",
      "The focus is not on making medical diagnoses or prescribing supplements, but on gaining a broader understanding of how factors such as nutrition, recovery, physical demands, and everyday habits may influence the body.",
      "This perspective can help place health-related factors into context and allows physiotherapy to be tailored in an even more individual and holistic way."
    ]
  },
  "Hausbesuche": {
    "title": "Home Visits",
    "paragraphs": [
      "Some situations make travelling to a clinic difficult or unnecessarily stressful. For this reason, treatment can also take place directly in your own home.",
      "Home visits provide highly personalised care in a familiar environment while offering greater flexibility, convenience, and comfort in everyday life."
    ]
  },
  "Betriebliche": {
    "title": "Workplace Health Promotion",
    "paragraphs": [
      "Workplace health promotion focuses on the physical and health-related challenges that arise in daily working life.",
      "Together, we analyse workplace demands, movement patterns, and potential risk factors within the organisation. Through workshops, active movement sessions, ergonomic guidance, and practical strategies, solutions are developed that are both realistic and easy to implement.",
      "Over time, these measures can contribute to improved health, performance, and overall wellbeing in the workplace."
    ]
  }
};
function openLeistungInfo(key){
  const data = (typeof currentLang !== 'undefined' && currentLang === 'en' && leistungDataEN[key])
    ? leistungDataEN[key] : leistungData[key];
  if(!data) return;
  document.getElementById('li-title').textContent = data.title;
  const textEl = document.getElementById('li-text');
  if(data.paragraphs){
    textEl.innerHTML = data.paragraphs.map(p => '<p style="margin-bottom:12px;line-height:1.75;">' + p + '</p>').join('');
  } else {
    textEl.textContent = data.text;
  }
  document.getElementById('leistung-modal').classList.add('open');
}
function closeLeistungInfo(){
  document.getElementById('leistung-modal').classList.remove('open');
}

// ── Bilder-Folge ──
(function(){
  const slides = document.querySelectorAll('.portrait-slide');
  if(!slides.length) return;
  const box = slides[0].closest('.portrait-box');
  let current = 0, timer;
  function show(n){ slides[current].classList.remove('active'); current = (n + slides.length) % slides.length; slides[current].classList.add('active'); }
  function start(){ clearInterval(timer); timer = setInterval(() => { if(box) box.classList.remove('schnell'); show(current + 1); }, 3500); }
  document.querySelectorAll('.portrait-pfeil').forEach(b => b.addEventListener('click', () => {
    slides.forEach(x => { x.loading = 'eager'; });
    if(box) box.classList.add('schnell');
    show(current + Number(b.dataset.richtung));
    start();
  }));
  start();
})();
function openWerdegang(){ oeffne('werdegang-modal'); }
function closeWerdegang(){ schliesse('werdegang-modal'); }
function closeLeistungInfoNeu(){ schliesse('leistung-modal'); }
