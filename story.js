// Scrolling moves one iPad through four steps: ask, plan, write, check.
(() => {
  const root = document.documentElement, story = document.querySelector('.story');
  if (!story || matchMedia('(prefers-reduced-motion: reduce)').matches || !window.CSS || !CSS.supports('container-type: size')) return;
  root.classList.add('moves');
  const $ = s => story.querySelector(s), all = s => [...story.querySelectorAll(s)];
  const part = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const ease = x => x * x * (3 - 2 * x), out = x => 1 - Math.pow(1 - x, 3);
  const says = all('.says>div'), typed = $('.typed'), wish = typed.dataset.text, ask = $('.ask'), send = $('.send'), caret = $('.caret');
  const plan = $('.plan'), rows = all('.row'), sheet = $('.sheet'), res = $('.res'), device = $('.device');
  // Where each lesson lies before it finds its place.
  const loose = [[3.3, 36, -4], [0.2, 4, 3], [5, 6, -3], [1.2, 42, 4], [4.4, 33, 3], [2.3, 1, -4]];
  const lines = all('.ink path').map(p => ({ p, n: p.getTotalLength() }));
  const whole = lines.reduce((s, l) => s + l.n, 0); let sum = 0;
  lines.forEach(l => { l.from = sum / whole; sum += l.n; l.to = sum / whole; });
  const single = s => { const p = $(s); return { p, n: p.getTotalLength() }; };
  const curve = single('.curve'), circle = single('.ring');
  const draw = (l, x) => { l.p.style.strokeDasharray = l.n + ' ' + (l.n + 9); l.p.style.strokeDashoffset = l.n * (1 - x); l.p.style.visibility = x > 0 ? 'visible' : 'hidden'; };

  function show(t) {
    says.forEach((s, i) => {
      const come = i ? part(t, i - .12, i + .08) : 1, go = i < 3 ? part(t, i + .8, i + .95) : 0;
      s.style.opacity = come * (1 - go); s.style.transform = `translateY(${(1 - ease(come)) * 28 - ease(go) * 28}px)`;
    });
    const write = part(t, .04, .6);
    typed.textContent = wish.slice(0, Math.round(wish.length * write)); caret.style.opacity = write < 1 ? 1 : 0;
    const press = part(t, .66, .74) - part(t, .76, .84); send.style.transform = `scale(${1 - press * .08})`;
    const leave = ease(part(t, .84, 1)); ask.style.opacity = 1 - leave; ask.style.transform = `translateY(${-leave * 8}%)`;
    plan.style.opacity = ease(part(t, .92, 1.08));
    const step = rows[0].offsetHeight, slip = device.clientWidth < device.clientHeight ? .74 : .56;
    rows.forEach((r, i) => {
      const seen = part(t, .98 + i * .035, 1.14 + i * .035), k = ease(part(t, 1.28 + i * .045, 1.62 + i * .045)), [y, x, a] = loose[i];
      r.style.opacity = seen; r.style.setProperty('--loose', 1 - k); r.style.width = slip * 100 + (100 - slip * 100) * k + '%';
      r.style.transform = `translate(${x * (1 - slip) / .44 * (1 - k) / (slip + (1 - slip) * k)}%,${(y + (i - y) * k) * step}px) rotate(${a * (1 - k)}deg) scale(${.9 + .1 * k})`;
    });
    // The next lesson opens into its page.
    const open = ease(part(t, 1.93, 2.16));
    const box = rows[2].offsetHeight, top = plan.querySelector('.rows').offsetTop + 2 * box, h = sheet.offsetHeight;
    sheet.style.visibility = open > 0 ? 'visible' : 'hidden';
    sheet.style.clipPath = `inset(${top * (1 - open)}px ${7 * (1 - open)}% ${(h - top - box) * (1 - open)}px ${7 * (1 - open)}%)`;
    const pen = part(t, 2.14, 2.86); lines.forEach(l => draw(l, part(pen, l.from, l.to)));
    $('.graph').style.opacity = part(t, 2.2, 2.3); draw(curve, ease(part(t, 2.3, 2.75)));
    draw(circle, ease(part(t, 3.08, 3.36)));
    const note = out(part(t, 3.34, 3.5)); $('.note').style.opacity = note; $('.note').style.transform = `translateX(${(1 - note) * 14}px)`;
    res.style.transform = `translateY(${(1 - out(part(t, 3.46, 3.64))) * 105}%)`;
  }

  let now = 0, running = false;
  const aim = () => { const b = story.getBoundingClientRect(); return Math.min(1, Math.max(0, -b.top / (b.height - innerHeight))) * 3.9; };
  const tick = () => {
    const goal = aim(); now += (goal - now) * .16;
    if (Math.abs(goal - now) < .0008) now = goal;
    show(now);
    if (now !== goal) requestAnimationFrame(tick); else running = false;
  };
  const wake = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', () => { show(now); wake(); });
  now = aim(); show(now);
})();
