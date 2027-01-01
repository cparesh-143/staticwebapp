// Animated perspective field of luminous points for .sky hero canvas
(() => {
  const canvas = document.querySelector('.sky canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colors = ['#1666ff', '#199aff', '#19dfed', '#38e8c6', '#10adfc', '#3260ff'];

  let w = 0, h = 0, mobile = false, height = 0;
  let stars = [];
  let phase = 0;
  let rafId = null;
  let visible = true;

  function buildStars() {
    let seed = 149;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const count = Math.min(Math.floor(w * 0.65), 650);
    stars = Array.from({ length: count }, () => ({
      x: rand() * w,
      y: rand() * height,
      s: rand() * 1.5 + 0.4,
      a: rand() * 0.45 + 0.1
    }));
  }

  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    mobile = w <= 700;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    height = mobile ? w * 0.68 : h * 0.92;
    buildStars();
    render();
  }

  function render() {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(0, h - height);

    // Subtle deep navy radial ambient glow
    const glow = ctx.createRadialGradient(w * 0.78, height * 0.5, 0, w * 0.78, height * 0.5, height * 0.78);
    glow.addColorStop(0, '#063758');
    glow.addColorStop(0.55, '#061d3d');
    glow.addColorStop(1, '#050e20');
    ctx.fillStyle = glow;
    ctx.fillRect(0, -h, w, height + h);

    // Ambient starfield
    ctx.globalCompositeOperation = 'lighter';
    for (const st of stars) {
      ctx.fillStyle = `rgba(56, 189, 248, ${st.a})`;
      ctx.fillRect(st.x, st.y, st.s, st.s);
    }

    // Undulating luminous dot-wave ribbons
    const rows = mobile ? 42 : 68;
    const grad = ctx.createLinearGradient(w * (mobile ? 0 : 0.35), 0, w, 0);
    colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
    ctx.fillStyle = ctx.strokeStyle = grad;

    for (let j = 0; j < rows; j++) {
      const z = j / (rows - 1);
      const step = (mobile ? 4.4 : 6.2) * (1 + z * z * 1.55);
      const points = [];
      ctx.beginPath();

      for (let x = w * 0.77 - Math.ceil((w * 0.79) / step) * step; x < w + step; x += step) {
        const u = mobile ? 0.38 + 0.62 * (x / w) : x / w;
        const peak = (a, b) => Math.exp(-(((u - a) / b) ** 2));
        const y = height * (
          0.52 + 0.43 * z
          - (0.40 + 0.06 * Math.sin(z * 8 + phase)) * peak(0.84 - 0.28 * z, 0.11 + 0.05 * z)
          + 0.065 * Math.sin(14 * u + z * 9 + phase * 1.2)
          - 0.30 * peak(1.10 - 0.12 * z, 0.13)
          + 0.05 * Math.sin(22 * u - 5 * z - phase)
        );
        ctx.lineTo(x, y);
        points.push([x, y]);
      }

      ctx.globalAlpha = 0.09;
      ctx.lineWidth = 0.65;
      ctx.stroke();

      ctx.globalAlpha = 0.42 + 0.24 * Math.sin(z * 11 + phase) ** 2;
      ctx.beginPath();
      const r = (mobile ? 0.7 : 0.92) * (1 + z * z * 1.4);
      for (const [x, y] of points) {
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    // Smooth dark fade behind left-aligned hero typography
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    const shade = mobile
      ? ctx.createLinearGradient(0, 0, 0, height)
      : ctx.createLinearGradient(0, 0, w, 0);
    shade.addColorStop(0, '#050e20');
    shade.addColorStop(mobile ? 0.15 : 0.42, '#050e20');
    shade.addColorStop(mobile ? 0.6 : 0.68, 'rgba(5, 14, 32, 0)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, -1, w, height + 2);
    ctx.restore();
  }

  function tick() {
    if (!visible || prefersReduced) return;
    phase += 0.008;
    render();
    rafId = requestAnimationFrame(tick);
  }

  new ResizeObserver(resize).observe(canvas);

  if (!prefersReduced) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible && !rafId) tick();
      if (!visible && rafId) { cancelAnimationFrame(rafId); rafId = null; }
    }).observe(canvas);
    tick();
  }
})();