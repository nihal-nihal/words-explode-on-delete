const canvas = document.querySelector("canvas"),
  c = canvas.getContext("2d");
const TAU = Math.PI * 2,
  { sin, cos, abs, hypot, exp, min, max, sqrt, pow, floor, round } = Math;
const clamp = (v, lo = 0, hi = 1) => max(lo, min(hi, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const wrap = (n, m) => ((n % m) + m) % m;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pointer = { x: 0, y: 0, down: false };
function box(x, y, w, h, r, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function dot(x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, max(0, r), 0, TAU);
  c.fill();
}
function text(s, x, y, size, color = "#191a1c", weight = 600) {
  c.font = weight + " " + size + "px -apple-system,system-ui,sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = color;
  c.fillText(s, x, y);
}
function action(label, fn) {
  const btn = document.createElement("button");
  btn.textContent = label;
  btn.onclick = () => fn(btn);
  document.querySelector("#actions").prepend(btn);
  return btn;
}
// Logical coordinates stay constant when the browser toolbar moves.
function run(width, height, draw, gesture) {
  let scale,
    ox,
    oy,
    id,
    last = 0,
    time = 0;
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      dpr = min(devicePixelRatio, 2);
    canvas.width = round(w * dpr);
    canvas.height = round(h * dpr);
    scale = min(w / width, h / height, 1.6);
    ox = (w - scale * width) / 2;
    oy = (h - scale * height) / 2;
    c.setTransform(scale * dpr, 0, 0, scale * dpr, ox * dpr, oy * dpr);
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  function send(type, x, y) {
    pointer.x = clamp(x, 0, width);
    pointer.y = clamp(y, 0, height);
    if (type !== "move") pointer.down = type === "start";
    gesture(type, pointer.x, pointer.y);
  }
  function input(e) {
    if (e.type === "pointerdown") {
      if (id != null || e.button !== 0) return;
      id = e.pointerId;
      canvas.setPointerCapture(id);
    } else if (e.pointerId !== id) return;
    const rect = canvas.getBoundingClientRect();
    const type =
      e.type === "pointerdown"
        ? "start"
        : e.type === "pointermove"
          ? "move"
          : "end";
    send(
      type,
      (e.clientX - rect.left - ox) / scale,
      (e.clientY - rect.top - oy) / scale,
    );
    if (type === "end") id = null;
  }
  for (const type of [
    "pointerdown",
    "pointermove",
    "pointerup",
    "pointercancel",
  ])
    canvas.addEventListener(type, input);
  canvas.onlostpointercapture = (e) => {
    if (id === e.pointerId) {
      id = null;
      send("end", pointer.x, pointer.y);
    }
  };
  pointer.x = width / 2;
  pointer.y = height / 2;
  canvas.onkeydown = (e) => {
    if (
      !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)
    )
      return;
    e.preventDefault();
    if (e.key === " ") {
      if (!e.repeat) send(pointer.down ? "end" : "start", pointer.x, pointer.y);
      return;
    }
    const x =
      pointer.x + ((e.key === "ArrowRight") - (e.key === "ArrowLeft")) * 14;
    const y =
      pointer.y + ((e.key === "ArrowDown") - (e.key === "ArrowUp")) * 14;
    if (!pointer.down) send("start", pointer.x, pointer.y);
    send("move", x, y);
  };
  document.querySelector("#reset").onclick = () => location.reload();
  function frame(now) {
    const dt = clamp((now - last) / 1000, 0, 0.04);
    last = now;
    time += dt;
    c.save();
    c.clearRect(
      -ox / scale,
      -oy / scale,
      canvas.width / scale,
      canvas.height / scale,
    );
    draw(dt, time);
    c.restore();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
