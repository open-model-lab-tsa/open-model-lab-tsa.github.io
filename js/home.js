{
  const m = new TextModel(STORY),
    box = document.getElementById("demo");
  let run = !matchMedia("(prefers-reduced-motion: reduce)").matches,
    last = 0;
  const show = () => {
    box.textContent = m.write(150, 0.5);
    document.getElementById("demos").textContent = m.steps.toLocaleString();
  };
  const tick = (t) => {
    if (!run) return;
    if (m.steps < 3000) m.train(6);
    else document.getElementById("demoh").textContent = "This model learned to write";
    if (t - last > 1300) {
      last = t;
      show();
    }
    requestAnimationFrame(tick);
  };
  const b = document.getElementById("pause");
  const label = () => (b.textContent = run ? "Pause" : "Play");
  b.onclick = () => {
    run = !run;
    label();
    if (run) requestAnimationFrame(tick);
  };
  label();
  show();
  if (run) requestAnimationFrame(tick);
}
// Pick up where the student left off.
{
  const update = () => {
    const p = Progress.load(),
      all = Object.entries(TASKS),
      next = all.find(([k]) => !p[k]),
      start = document.getElementById("start");
    document.querySelectorAll(".modstat").forEach((el) => {
      const mine = all.filter(([, t]) => t[2] === el.dataset.page),
        n = mine.filter(([k]) => p[k]).length;
      el.textContent = `${n} of ${mine.length} activities done`;
      el.classList.toggle("ok", n === mine.length);
    });
    if (!next) {
      start.textContent = "See my certificate";
      start.href = "dashboard.html";
    } else if (Progress.xp()) {
      start.textContent = "Continue: " + next[1][0];
      start.href = `${next[1][2]}#${next[0]}`;
    }
  };
  addEventListener("pageshow", update);
  update();
}
