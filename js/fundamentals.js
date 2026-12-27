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
  let busy = false,
    byHand = true, // XP is for sorting them yourself
    raf = 0;
  function draw() {
    g.clearRect(0, 0, W, W);
    for (let i = 0; i < 40; i++)
      for (let j = 0; j < 40; j++) {
        const p = n.predict({ x: (i + 0.5) / 40, y: (j + 0.5) / 40 });
        g.fillStyle = p > 0.5 ? `rgba(200,64,31,${(p - 0.5) * 0.5})` : `rgba(10,104,71,${(0.5 - p) * 0.5})`;
        // Whole-pixel edges, so the see-through squares do not overlap and leave lines.
        const l = Math.round(X(i / 40)),
          t = Math.round(Y((j + 1) / 40));
        g.fillRect(l, t, Math.round(X((i + 1) / 40)) - l, Math.round(Y(j / 40)) - t);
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
    // Keep the axis labels readable when the chart shrinks on a phone.
    g.font = Math.round(Math.min(30, (15 * W) / (c.clientWidth || W))) + "px Atkinson, sans-serif";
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
    const z = 0.6 * n.w1 + 0.5 * n.w2 + n.b,
      sp = (v) => (v < 0 ? "" : "+") + v.toFixed(1);
    $("f1").textContent = "× " + n.w1.toFixed(1);
    $("f2").textContent = "× " + n.w2.toFixed(1);
    $("f3").textContent = sp(n.b);
    $("f4").textContent = z.toFixed(1);
    $("f5").textContent = Math.round(sigmoid(z) * 100) + "%";
    const a = n.accuracy(pts);
    $("acc").textContent = Math.round(a * 100) + "%";
    $("end").style.fill = z > 0 ? "var(--coral)" : "var(--green)";
    $("end").style.stroke = $("end").style.fill;
    $("goal").textContent = !byHand
      ? Progress.load().neuron
        ? "The computer did that. Press Start over to try it by hand again."
        : "The computer did that. Press Start over and beat it by hand to earn the XP."
      : a >= 0.95
        ? "You did it. Now let the computer try."
        : "Get to 95%.";
    if (a >= 0.95 && byHand) Progress.done("neuron");
  }
  const said = $("said");
  const sync = () => {
    $("w1").value = n.w1;
    $("w2").value = n.w2;
    $("b").value = n.b;
  };
  ["w1", "w2", "b"].forEach(
    (k) =>
      ($(k).oninput = (e) => {
        busy = false;
        said.setAttribute("aria-live", "polite");
        n[k] = +e.target.value;
        draw();
      }),
  );
  $("auto").onclick = () => {
    cancelAnimationFrame(raf);
    busy = true;
    byHand = false;
    said.setAttribute("aria-live", "off"); // read the result once, not every frame
    let k = 0;
    const go = () => {
      if (!busy || k++ > 110) {
        said.setAttribute("aria-live", "polite");
        draw();
        return;
      }
      for (let i = 0; i < 12; i++) n.step(pts, 1.2);
      for (const q of ["w1", "w2", "b"]) n[q] = Math.max(-15, Math.min(15, n[q]));
      sync();
      draw();
      raf = requestAnimationFrame(go);
    };
    go();
  };
  $("reset").onclick = () => {
    busy = false;
    byHand = true;
    said.setAttribute("aria-live", "polite");
    n.w1 = n.w2 = n.b = 0;
    sync();
    draw();
  };
  draw();
  addEventListener("resize", draw);
  document.fonts && document.fonts.ready.then(draw);
}
{
  let m = null,
    on = false,
    frame = 0,
    hist = [];
  $("src").value = STORY;
  const temp = () => +$("temp").value,
    clean = () => $("src").value.replace(/\s+/g, " ").trim(),
    temps = [...document.querySelectorAll(".temp")],
    showTemp = () => document.querySelectorAll(".tv").forEach((e) => (e.textContent = temp()));
  showTemp();
  // The five likeliest next letters for whatever is in the box.
  const next = () => {
    $("nextnote").hidden = !!m;
    if (!m) return ($("next").innerHTML = "");
    const low = Object.fromEntries(m.chars.map((c) => [c.toLowerCase(), c])),
      typed = [...("     " + $("ctx").value)].slice(-m.C),
      blank = m.id[" "] ?? 0,
      ctx = typed.map((c) => m.id[c] ?? m.id[low[c.toLowerCase()]] ?? blank),
      p = m.probs(m.forward(ctx).o, temp());
    const top = [...p.keys()].sort((a, b) => p[b] - p[a]).slice(0, 5);
    $("next").replaceChildren(
      ...top.map((k) => {
        const li = document.createElement("li"),
          name = document.createElement("b"),
          bar = document.createElement("span"),
          fill = document.createElement("i"),
          pc = document.createElement("span");
        name.textContent = m.chars[k] === " " ? "space" : m.chars[k];
        bar.className = "bar";
        fill.style.width = p[k] * 100 + "%";
        bar.append(fill);
        pc.textContent = p[k] > 0 && p[k] < 0.01 ? "under 1%" : Math.round(p[k] * 100) + "%";
        li.append(name, bar, pc);
        return li;
      }),
    );
  };
  $("ctx").oninput = next;
  const chart = () => {
    const g = $("lossc").getContext("2d");
    g.clearRect(0, 0, 560, 150);
    g.strokeStyle = "#b9c7c0";
    g.strokeRect(1, 1, 558, 148);
    if (hist.length < 2) return;
    const top = hist[0] || 1;
    g.strokeStyle = "#0a6847";
    g.lineWidth = 4;
    g.beginPath();
    hist.forEach((v, i) => g.lineTo(4 + (i / (hist.length - 1)) * 552, 146 - Math.min(1, v / top) * 136));
    g.stroke();
  };
  const label = () => {
    $("go").textContent =
      !m || !m.steps ? "Train" : m.raw === clean() ? "Keep training" : "Train on new text";
  };
  $("src").oninput = () => on || label();
  const stop = () => {
    on = false;
    cancelAnimationFrame(frame);
    $("out").setAttribute("aria-live", "polite");
    label();
    chart();
    next();
  };
  $("go").onclick = () => {
    if (on) return stop();
    const t = clean();
    if (t.length < 200) {
      $("out").textContent = "Add more text first. The model needs at least 200 characters to learn from.";
      return;
    }
    if (!m || m.raw !== t) {
      m = new TextModel(t.slice(0, 20000));
      m.raw = t;
      hist = [m.loss];
    }
    on = true;
    $("out").setAttribute("aria-live", "off");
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
        next();
      }
      if (m.steps >= 400) Progress.done("text");
      if (m.steps % 3000 === 0) {
        stop();
        chart();
        next();
        $("out").textContent = m.write(240, temp());
        return;
      }
      frame = requestAnimationFrame(loop);
    };
    loop();
  };
  $("fresh").onclick = () => {
    stop();
    m = null;
    hist = [];
    chart();
    next();
    $("steps").textContent = "0";
    $("loss").textContent = "none yet";
    $("out").textContent = "Press Train to start.";
    $("write").disabled = true;
    $("go").textContent = "Train";
  };
  $("write").onclick = () => {
    if (!m) return;
    if (!on) $("out").setAttribute("aria-live", "polite");
    $("out").textContent = m.write(240, temp());
  };
  // Two sliders for the same setting, one by the writing and one by the chart.
  temps.forEach(
    (t) =>
      (t.oninput = () => {
        temps.forEach((o) => (o.value = t.value));
        showTemp();
        $("out").setAttribute("aria-live", "off"); // do not read a new sample for every move
        if (m) $("out").textContent = m.write(240, temp());
        next();
      }),
  );
  chart();
}
quiz(
  $("quiz"),
  [
    [
      "What does a model change while it is training?",
      ["Its weights", "Its training data", "The question you asked"],
      0,
      "The data stays the same. The weights move a little at each training step.",
    ],
    [
      "A model trained on the robot story wrote a sentence about Maya that was not in the story. Why?",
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
