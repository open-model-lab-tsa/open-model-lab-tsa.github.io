{
  const $ = (id) => document.getElementById(id),
    day = pictures(200, false, 900),
    night = pictures(200, true, 901);
  const show = (el, set, m) => {
    el.innerHTML = "";
    set.slice(0, 16).forEach((s) => {
      const c = document.createElement("canvas");
      c.width = c.height = 14;
      const g = c.getContext("2d"),
        im = g.createImageData(14, 14);
      s.x.forEach((v, i) => {
        im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v * 255;
        im.data[i * 4 + 3] = 255;
      });
      g.putImageData(im, 0, 0);
      const kind = s.label ? "bottle" : "cup",
        ok = !m || m.run(s.x).p > 0.5 === (s.label === 1);
      if (!ok) c.className = "no";
      c.setAttribute("role", "img");
      c.setAttribute("aria-label", kind + (m ? (ok ? ", correct" : ", wrong") : ""));
      el.append(c);
    });
  };
  const lab = () => ($("nv").textContent = $("n").value);
  $("n").oninput = lab;
  lab();
  show($("dp"), day);
  show($("np"), night);
  $("train").onclick = () => {
    const b = $("train");
    b.disabled = true;
    b.textContent = "Training...";
    setTimeout(() => {
      const k = +$("n").value,
        m = new ImageModel(14, 3);
      m.train([...pictures(120, false, 10), ...pictures(k, true, 20)], 25);
      const a = m.accuracy(day),
        z = m.accuracy(night),
        pc = (v) => Math.round(v * 100) + "%";
      $("da").textContent = pc(a);
      $("na").textContent = pc(z);
      $("db").style.width = pc(a);
      $("nb").style.width = pc(z);
      $("nb").style.background = z < 0.9 ? "#c8401f" : "";
      show($("dp"), day, m);
      show($("np"), night, m);
      if (a >= 0.9 && z >= 0.9) {
        $("msg").textContent =
          "Audit passed. Both groups are at 90% or higher, and you fixed it with better data.";
        Progress.done("audit");
      } else
        $("msg").textContent =
          `Audit failed. The model is ${Math.round((a - z) * 100)} points worse on night photos. Change the training set and try again.`;
      b.disabled = false;
      b.textContent = "Train and test";
    }, 40);
  };
  quiz(
    $("quiz"),
    [
      [
        "You use AI to quiz you before a test. Your teacher allows AI for studying.",
        ["Honest use", "Cheating"],
        0,
        "You are doing the learning, and it follows the rules.",
      ],
      [
        "AI writes your essay and you change a few words before turning it in as your own.",
        ["Honest use", "Cheating"],
        1,
        "The thinking and writing were supposed to be yours.",
      ],
      [
        "You are not sure if AI is allowed on a project. What should you do first?",
        ["Use it and stay quiet", "Ask your teacher", "Use it only a little"],
        1,
        "Rules are different in every class, so ask before you start.",
      ],
    ],
    "quiz3",
  );
}
