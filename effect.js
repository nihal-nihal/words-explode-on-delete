const main = document.querySelector("main");
const messages = [
  "Your transfer to Anika has been deposited.",
  "Your payment of ₹1,250 was successful.",
  "Your account statement is ready to view.",
  "You received ₹500 from Aarav.",
  "Your virtual card is ready to use.",
  "You added ₹2,000 to your travel fund.",
  "Your balance is above your savings goal.",
  "Your monthly summary is ready.",
];
const glyphs = [],
  layer = document.createElement("canvas");
layer.width = 780;
layer.height = 1620;
const ctx = layer.getContext("2d");
ctx.scale(2, 2);
main.insertAdjacentHTML(
  "beforeend",
  '<nav><button aria-label="Restore messages"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" data-slot="icon"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"></path></svg></button><button aria-label="Toggle theme"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" data-slot="icon"><path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"></path></svg></button></nav><small>TODAY</small><section></section>',
);
main.append(layer);
const list = main.querySelector("section");

function remove(row) {
  const bounds = main.getBoundingClientRect(),
    scale = 390 / bounds.width;
  for (const letter of row.querySelectorAll("span")) {
    const r = letter.getBoundingClientRect();
    if (letter.textContent.trim())
      glyphs.push({
        char: letter.textContent,
        x: (r.left - bounds.left) * scale,
        y: (r.bottom - bounds.top) * scale,
        vx: (Math.random() - 0.5) * 420,
        vy: -Math.random() * 285,
        a: 0,
        w: Math.random() * 10 - 5,
      });
  }
  row.style.height = "0";
  row.style.opacity = 0;
  row.style.pointerEvents = "none";
  setTimeout(() => row.remove(), 320);
}
function populate() {
  glyphs.length = 0;
  list.replaceChildren();
  messages.forEach((message, i) => {
    const row = document.createElement("div");
    row.innerHTML =
      '<button aria-label="Delete">Delete</button><button class="msg"><b>' +
      (i % 2
        ? '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" data-slot="icon"><path stroke-linecap="round" stroke-linejoin="round" d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25"></path></svg>'
        : '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" data-slot="icon"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3"></path></svg>') +
      "</b><div>" +
      message
        .split(" ")
        .map(
          (word) =>
            "<i>" +
            [...word].map((l) => "<span>" + l + "</span>").join("") +
            "</i>",
        )
        .join(" ") +
      "<time>" +
      (i + 1) +
      "h ago</time></div><em>●</em></button>";
    const b = row.lastChild;
    let start = 0,
      d = 0;
    b.onpointerdown = (e) => {
      start = e.clientX;
      d = 0;
      b.setPointerCapture(e.pointerId);
    };
    b.onpointermove = (e) => {
      if (!b.hasPointerCapture(e.pointerId)) return;
      d = Math.max(0, start - e.clientX);
      b.style.translate = -d + "px";
    };
    b.onpointerup = () => {
      if (d > b.offsetWidth * 0.42 || d < 4) remove(row);
      else b.style.translate = d > 15 ? "-22cqw" : "0";
    };
    b.onpointercancel = () => (b.style.translate = "0");
    b.onclick = (e) => {
      if (e.detail === 0) remove(row);
    };
    row.firstChild.onclick = () => remove(row);
    list.append(row);
  });
}
main.querySelector("nav button").onclick = populate;
main.querySelector("nav button+button").onclick = () =>
  main.classList.toggle("day");
let previous;
main.addEventListener("pointermove", (e) => {
  const r = main.getBoundingClientRect(),
    x = ((e.clientX - r.left) * 390) / r.width,
    y = ((e.clientY - r.top) * 810) / r.height;
  const dx = previous ? x - previous.x : 0,
    dy = previous ? y - previous.y : 0;
  previous = { x, y };
  for (const p of glyphs) {
    const dist = Math.hypot(x - p.x, y - p.y),
      force = Math.max(0, 1 - dist / 66);
    if (!force) continue;
    p.vx = Math.max(
      -700,
      Math.min(700, p.vx + force * (dx * 17 + (p.x - x) * 5)),
    );
    p.vy = Math.max(
      -650,
      Math.min(p.vy, -force * (300 + Math.max(0, -dy) * 14)),
    );
    p.w += force * dx * 0.18;
  }
});
main.onpointerleave = () => {
  previous = null;
};
let last = 0;
function animate(now) {
  const dt = Math.min(0.032, (now - last) / 1000);
  last = now;
  ctx.clearRect(0, 0, 390, 810);
  ctx.fillStyle = main.classList.contains("day") ? "#171717" : "white";
  ctx.font = "500 14px Inter";
  for (let i = 0; i < glyphs.length; i++) {
    const p = glyphs[i];
    p.vy += 980 * dt;
    if (p.y < 22) {
      p.y = 22;
      p.vy = Math.abs(p.vy) * 0.4;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.a += dt * p.w;
    if (p.x < 18 || p.x > 372) {
      p.vx *= -0.62;
      p.x = Math.max(18, Math.min(372, p.x));
    }
    const floor = 777 - Math.floor(i / 34) * 10 + Math.sin(i * 17) * 4;
    if (p.y >= floor) {
      p.y = floor;
      p.vy *= -0.38;
      p.vx *= 0.82;
      p.w *= 0.83;
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.a);
    ctx.fillText(p.char, 0, 0);
    ctx.restore();
  }
  requestAnimationFrame(animate);
}
populate();
requestAnimationFrame(animate);
