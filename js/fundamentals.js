const $ = (id) => document.getElementById(id);
{
  const r = randomizer(11),
    pts = Array.from({ length: 70 }, (_, i) => {
      const s = i % 2,
        x = (s ? 0.68 : 0.33) + gauss(r) * 0.11,
        y = (s ? 0.64 : 0.34) + gauss(r) * 0.11;
      return { x: Math.min(0.98, Math.max(0.02, x)), y: Math.min(0.98, Math.max(0.02, y)), label: s };
    });
  const n = new Neuron(),
    c = $("plane"),
    g = c.getContext("2d"),
    W = 560,
    P = 46,
    X = (v) => P + v * (W - P - 14),
    Y = (v) => W - P - v * (W - P - 14);
  let busy = false;
  function draw() {
    g.clearRect(0, 0, W, W);
    for (let i = 0; i < 40; i++)
      for (let j = 0; j < 40; j++) {
        const p = n.predict({ x: (i + 0.5) / 40, y: (j + 0.5) / 40 });
        g.fillStyle = p > 0.5 ? `rgba(200,64,31,${(p - 0.5) * 0.5})` : `rgba(10,104,71,${(0.5 - p) * 0.5})`;
        g.fillRect(X(i / 40), Y((j + 1) / 40), (W - P - 14) / 40 + 1, (W - P - 14) / 40 + 1);
      }
    for (const p of pts) {
      g.fillStyle = p.label ? "#c8401f" : "#0a6847";
      g.strokeStyle = "#fff";
      g.lineWidth = 2;
      g.beginPath();
      p.label ? g.rect(X(p.x) - 7, Y(p.y) - 7, 14, 14) : g.arc(X(p.x), Y(p.y), 8, 0, 7);
      g.fill();
      g.stroke();
    }
    g.fillStyle = "#16211d";
    g.font = "18px Atkinson, sans-serif";
    g.textAlign = "center";
    g.fillText("More links", W / 2, W - 12);
    g.save();
    g.translate(24, W / 2);
    g.rotate(-Math.PI / 2);
    g.fillText("More exclamation marks", 0, 0);
    g.restore();
    $("v1").textContent = n.w1.toFixed(1);
    $("v2").textContent = n.w2.toFixed(1);
    $("v3").textContent = n.b.toFixed(1);
    const a = n.accuracy(pts);
    $("acc").textContent = Math.round(a * 100) + "%";
    if (a >= 0.95) Progress.done("neuron");
  }
  const sync = () => {
    $("w1").value = n.w1;
    $("w2").value = n.w2;
    $("b").value = n.b;
  };
  ["w1", "w2", "b"].forEach(
    (k) =>
      ($(k).oninput = (e) => {
        busy = false;
        n[k] = +e.target.value;
        draw();
      }),
  );
  $("auto").onclick = () => {
    busy = true;
    let k = 0;
    const go = () => {
      if (!busy || k++ > 110) return;
      for (let i = 0; i < 12; i++) n.step(pts, 1.2);
      sync();
      draw();
      requestAnimationFrame(go);
    };
    go();
  };
  $("reset").onclick = () => {
    busy = false;
    n.w1 = n.w2 = n.b = 0;
    sync();
    draw();
  };
  draw();
  document.fonts && document.fonts.ready.then(draw);
}
{
  let m = null,
    on = false,
    hist = [];
  $("src").value = STORY;
  const temp = () => +$("temp").value;
  $("tv").textContent = temp();
  const chart = () => {
    const g = $("lossc").getContext("2d");
    g.clearRect(0, 0, 560, 150);
    g.strokeStyle = "#b9c7c0";
    g.strokeRect(1, 1, 558, 148);
    if (hist.length < 2) return;
    const top = hist[0];
    g.strokeStyle = "#0a6847";
    g.lineWidth = 4;
    g.beginPath();
    hist.forEach((v, i) => g.lineTo(4 + (i / (hist.length - 1)) * 552, 146 - Math.min(1, v / top) * 136));
    g.stroke();
  };
  const stop = () => {
    on = false;
    $("go").textContent = m && m.steps ? "Keep training" : "Train";
  };
  $("go").onclick = () => {
    if (on) return stop();
    const t = $("src").value;
    if (t.trim().length < 200) {
      $("out").textContent = "Add more text first. The model needs at least 200 characters to learn from.";
      return;
    }
    if (!m || m.raw !== t) {
      m = new TextModel(t.slice(0, 20000));
      m.raw = t;
      hist = [m.loss];
    }
    on = true;
    $("go").textContent = "Stop";
    $("write").disabled = false;
    let k = 0;
    const loop = () => {
      if (!on) return;
      m.train(8);
      hist.push(m.loss);
      if (hist.length > 700) hist = hist.filter((_, i) => i % 2 === 0);
      $("steps").textContent = m.steps.toLocaleString();
      $("loss").textContent = m.loss.toFixed(2);
      if (k++ % 25 === 0) {
        $("out").textContent = m.write(240, temp());
        chart();
      }
      if (m.steps >= 400) Progress.done("text");
      if (m.steps % 3000 === 0) return stop();
      requestAnimationFrame(loop);
    };
    loop();
  };
  $("fresh").onclick = () => {
    stop();
    m = null;
    hist = [];
    chart();
    $("steps").textContent = "0";
    $("loss").textContent = "none yet";
    $("out").textContent = "Press Train to start.";
    $("write").disabled = true;
    $("go").textContent = "Train";
  };
  $("write").onclick = () => ($("out").textContent = m.write(240, temp()));
  $("temp").oninput = () => {
    $("tv").textContent = temp();
    if (m) $("out").textContent = m.write(240, temp());
  };
  chart();
}
quiz(
  $("quiz"),
  [
    [
      "What does a model change while it is training?",
      ["Its weights", "Its training data", "The question you asked"],
      0,
      "The data stays the same. The weights move a little after each mistake.",
    ],
    [
      "Your model wrote a sentence about Maya that was not in the story. Why?",
      [
        "It remembered a different story",
        "It picked letters that were likely to come next",
        "It looked the answer up",
      ],
      1,
      "It only predicts what comes next. It has no way to check if that is true.",
    ],
    [
      "You want fewer surprises from a model. What should you do?",
      ["Raise the temperature", "Lower the temperature", "Delete its weights"],
      1,
      "A low temperature makes it stick to its most likely choices.",
    ],
  ],
  "quiz1",
);
