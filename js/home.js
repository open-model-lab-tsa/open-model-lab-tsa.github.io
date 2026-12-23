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
