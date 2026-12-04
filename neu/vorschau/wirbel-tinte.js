// Variante B (überarbeitet): Tinte aus tausenden scharfen Punkten, breit gestreut, vom Zeiger verwirbelt.
(function(){
  const TAU = Math.PI * 2, TINTS = ['24,88,84', '60,150,126', '30,78,100'], ALPHA = [0.42, 0.64, 0.84, 1], COLS = 256;
  let B = [], bandT = new Float32Array(COLS), sprT = new Float32Array(COLS);
  function gauss(){ return Math.random() + Math.random() + Math.random() - 1.5; }
  function tables(S, t){
    for(let i = 0; i < COLS; i++){
      const u = i / (COLS - 1);
      bandT[i] = S.H * (0.58 + 0.10 * Math.sin(TAU * (1.1 * u - 0.04 * t)) + 0.05 * Math.sin(TAU * (2.3 * u + 0.06 * t) + 1.3));
      sprT[i] = S.H * (0.115 + 0.06 * Math.sin(TAU * (0.9 * u + 0.05 * t) + 0.6) + 0.025 * Math.sin(TAU * (2.7 * u - 0.07 * t)));
    }
  }
  function col(x, S){ const i = (x / S.W * (COLS - 1)) | 0; return i < 0 ? 0 : i > COLS - 1 ? COLS - 1 : i; }
  function spawn(p, S, any){
    p.x = any ? S.W * (0.04 + 1.02 * Math.random()) : S.W * (0.01 + 0.05 * Math.random()); p.vx = 0; p.vy = 0;
    const c = col(p.x, S); p.y = bandT[c] + p.g * sprT[c];
  }
  function build(S){
    const n = S.mobile ? 4500 : 13500; B = []; tables(S, 0);
    for(let c = 0; c < 3; c++){ B[c] = []; for(let a = 0; a < 4; a++) B[c][a] = []; }
    for(let i = 0; i < n; i++){
      const r = Math.random(), c = r < 0.46 ? 0 : r < 0.82 ? 1 : 2, ra = Math.random(), a = ra < 0.35 ? 0 : ra < 0.65 ? 1 : ra < 0.88 ? 2 : 3;
      const p = {g:gauss() * (Math.random() < 0.3 ? 2.3 : 1), sz:(1.0 + Math.random() * 1.4) * (S.mobile ? 1.1 : 1), vx:0, vy:0, x:0, y:0};
      spawn(p, S, true); B[c][a].push(p);
    }
  }
  function draw(ctx, S, t, dt){
    const m = S.m, R = 180, step = Math.min(dt, 0.05); tables(S, t);
    for(let c = 0; c < 3; c++){
      ctx.fillStyle = 'rgb(' + TINTS[c] + ')';
      for(let a = 0; a < 4; a++){
        ctx.globalAlpha = ALPHA[a]; const arr = B[c][a];
        for(let i = 0; i < arr.length; i++){
          const p = arr[i];
          if(step > 0){
            const k = col(p.x, S), ty = bandT[k] + p.g * sprT[k];
            const f = 1.9 * Math.sin(p.x * 0.0021 + t * 0.11 + p.y * 0.0013) + 1.7 * Math.cos(p.y * 0.0027 - t * 0.09 + p.x * 0.0011);
            let ax = (14 + 24 * Math.cos(f) - p.vx) * 0.9, ay = (24 * Math.sin(f) + (ty - p.y) * 1.7 - p.vy) * 0.9;
            if(m.on){
              const dx = p.x - m.x, dy = p.y - m.y, d2 = dx * dx + dy * dy;
              if(d2 < R * R){ const d = Math.sqrt(d2) || 1, q = (1 - d / R) * (1 - d / R); ax += m.vx * q * 1.5 + (-dy / d) * q * 230 + dx / d * q * 80; ay += m.vy * q * 1.5 + (dx / d) * q * 230 + dy / d * q * 80; }
            }
            p.vx += ax * step; p.vy += ay * step; p.x += p.vx * step; p.y += p.vy * step;
            if(p.x > S.W * 1.07 || p.y < -90 || p.y > S.H + 90) spawn(p, S, false);
          }
          ctx.fillRect(p.x, p.y, p.sz, p.sz);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
  function click(S, x, y){
    for(let c = 0; c < 3; c++) for(let a = 0; a < 4; a++){ const arr = B[c][a]; for(let i = 0; i < arr.length; i++){ const p = arr[i], dx = p.x - x, dy = p.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1; if(d < 300){ const k = 1 - d / 300; p.vx += dx / d * k * 460; p.vy += dy / d * k * 460; } } }
  }
  PANWirbel.init({draw:draw, resize:build, click:click});
})();
