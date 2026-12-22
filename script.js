// Image gallery for the featured project
document.querySelectorAll("[data-gallery]").forEach((gallery) => {
  const slides = [...gallery.querySelectorAll(".slide")];
  const thumbs = [...gallery.querySelectorAll(".thumbs button")];
  const counter = gallery.querySelector(".counter");
  let index = 0;

  function show(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, n) => s.classList.toggle("is-active", n === index));
    thumbs.forEach((t, n) => {
      t.classList.toggle("is-active", n === index);
      t.setAttribute("aria-selected", n === index);
    });
    counter.textContent = `${index + 1} / ${slides.length}`;
  }

  gallery.querySelector(".prev").addEventListener("click", () => show(index - 1));
  gallery.querySelector(".next").addEventListener("click", () => show(index + 1));
  thumbs.forEach((t, n) => t.addEventListener("click", () => show(n)));
  gallery.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });
});

// A small snake game that plays itself: it heads for the food and avoids its own body.
(function snake() {
  const canvas = document.getElementById("snake");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const N = 16;
  const S = canvas.width / N;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  let body, food, score, best = 0;

  function reset() {
    body = [[4, 8], [3, 8], [2, 8]];
    score = 0;
    placeFood();
  }

  function placeFood() {
    do {
      food = [Math.floor(Math.random() * N), Math.floor(Math.random() * N)];
    } while (body.some(([x, y]) => x === food[0] && y === food[1]));
  }

  const blocked = (x, y, b) => x < 0 || y < 0 || x >= N || y >= N || b.some(([bx, by]) => bx === x && by === y);

  // Count the free cells reachable from a square, so the snake avoids trapping itself.
  function space(x, y, b) {
    const seen = new Set([x + "," + y]);
    const stack = [[x, y]];
    while (stack.length && seen.size < N * N) {
      const [cx, cy] = stack.pop();
      for (const [dx, dy] of dirs) {
        const nx = cx + dx, ny = cy + dy, key = nx + "," + ny;
        if (!seen.has(key) && !blocked(nx, ny, b)) { seen.add(key); stack.push([nx, ny]); }
      }
    }
    return seen.size;
  }

  function step() {
    const [hx, hy] = body[0];
    const rest = body.slice(0, -1);
    let bestMove = null, bestScore = -Infinity;
    for (const [dx, dy] of dirs) {
      const nx = hx + dx, ny = hy + dy;
      if (blocked(nx, ny, rest)) continue;
      const room = space(nx, ny, [[nx, ny], ...rest]);
      const dist = Math.abs(nx - food[0]) + Math.abs(ny - food[1]);
      const value = (room >= body.length ? 1000 : room * 10) - dist;
      if (value > bestScore) { bestScore = value; bestMove = [nx, ny]; }
    }
    if (!bestMove) { reset(); return; }
    body.unshift(bestMove);
    if (bestMove[0] === food[0] && bestMove[1] === food[1]) {
      score++;
      best = Math.max(best, score);
      if (body.length > N * N * 0.6) reset(); else placeFood();
    } else {
      body.pop();
    }
  }

  function draw() {
    ctx.fillStyle = "#0a0e13";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#121921";
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) if ((x + y) % 2) ctx.fillRect(x * S, y * S, S, S);
    ctx.fillStyle = "#f2c879";
    ctx.beginPath();
    ctx.arc(food[0] * S + S / 2, food[1] * S + S / 2, S * 0.32, 0, Math.PI * 2);
    ctx.fill();
    body.forEach(([x, y], i) => {
      ctx.fillStyle = i === 0 ? "#b8f5d6" : `rgba(126, 224, 176, ${1 - (i / body.length) * 0.55})`;
      ctx.fillRect(x * S + 2, y * S + 2, S - 4, S - 4);
    });
    ctx.fillStyle = "#9aa6b5";
    ctx.font = "500 12px 'JetBrains Mono', monospace";
    ctx.fillText(`score ${score}   best ${best}`, 10, canvas.height - 10);
  }

  reset();
  draw();
  if (still) return;

  let visible = true;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(canvas);
  setInterval(() => { if (visible && !document.hidden) { step(); draw(); } }, 110);
})();
