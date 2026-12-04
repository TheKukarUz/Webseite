// Variante B: Tinte im Wasser. Weiche, durchscheinende Wolken fließen in einem Band und werden vom Zeiger verwirbelt.
(function(){
  const TAU = Math.PI * 2, tints = [[24,88,84], [60,150,126], [30,78,96]], sprites = [];
  let P = [], bandY = null;
  function makeSprite(c){
    const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + c + ',1)'); gr.addColorStop(0.4, 'rgba(' + c + ',0.42)'); gr.addColorStop(1, 'rgba(' + c + ',0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return s;
  }
  tints.forEach(c => sprites.push(makeSprite(c.join(','))));
  function gauss(){ return Math.random() + Math.random() + Math.random() - 1.5; }
  function band(x, t, S){ return S.H * (0.60 + 0.10 * Math.sin(TAU * (1.1 * x / S.W - 0.04 * t)) + 0.05 * Math.sin(TAU * (2.3 * x / S.W + 0.06 * t) + 1.3)); }
  function spawn(p, S, t, any){
    p.x = any ? S.W * (0.12 + 0.92 * Math.random()) : S.W * (0.08 + 0.06 * Math.random());
    p.y = band(p.x, t, S) + gauss() * S.H * 0.09; p.vx = 0; p.vy = 0;
  }
  function build(S){
    const n = S.mobile ? 260 : 640; P = [];
    for(let i = 0; i < n; i++){
      const small = Math.random() < 0.4;
      const p = {s:small ? 10 + Math.random() * 16 : 34 + Math.random() * 46, a:small ? 0.18 + Math.random() * 0.12 : 0.07 + Math.random() * 0.07, c:(Math.random() * 3) | 0, ph:Math.random() * TAU};
      spawn(p, S, 0, true); P.push(p);
    }
  }
  function draw(ctx, S, t, dt){
    const m = S.m, R = 170, step = Math.min(dt, 0.05);
    for(let i = 0; i < P.length; i++){
      const p = P[i];
      if(step > 0){
        const f = 2.1 * Math.sin(p.x * 0.0021 + t * 0.11 + p.y * 0.0013) + 1.8 * Math.cos(p.y * 0.0027 - t * 0.09 + p.x * 0.0011);
        let ax = (16 + 30 * Math.cos(f) - p.vx) * 0.9, ay = (30 * Math.sin(f) + (band(p.x, t, S) - p.y) * 1.5 - p.vy) * 0.9;
        if(m.on){
          const dx = p.x - m.x, dy = p.y - m.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
          if(d < R){ const k = (1 - d / R) * (1 - d / R); ax += m.vx * k * 1.5 + (-dy / d) * k * 210 + dx / d * k * 70; ay += m.vy * k * 1.5 + (dx / d) * k * 210 + dy / d * k * 70; }
        }
        p.vx += ax * step; p.vy += ay * step; p.x += p.vx * step; p.y += p.vy * step;
        if(p.x > S.W * 1.06 || p.y < -80 || p.y > S.H + 80) spawn(p, S, t, false);
      }
      const sz = p.s * (0.92 + 0.16 * Math.sin(p.ph + t * 0.6));
      ctx.globalAlpha = p.a * (0.8 + 0.2 * Math.sin(p.ph * 1.7 + t));
      ctx.drawImage(sprites[p.c], p.x - sz / 2, p.y - sz / 2, sz, sz);
    }
    ctx.globalAlpha = 1;
  }
  function click(S, x, y){
    for(let i = 0; i < P.length; i++){ const p = P[i], dx = p.x - x, dy = p.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1; if(d < 280){ const k = 1 - d / 280; p.vx += dx / d * k * 420; p.vy += dy / d * k * 420; } }
  }
  PANWirbel.init({draw:draw, resize:build, click:click});
})();
