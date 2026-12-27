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
    if (b.getAttribute("aria-disabled")) return;
    b.setAttribute("aria-disabled", "true");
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
      const row = document.createElement("tr");
      [k, pc(a), pc(z)].forEach((v) => (row.insertCell().textContent = v));
      $("runs").prepend(row);
      if ($("runs").rows.length > 6) $("runs").lastChild.remove();
      $("log").hidden = false;
      show($("dp"), day, m);
      show($("np"), night, m);
      if (a >= 0.9 && z >= 0.9) {
        $("msg").textContent =
          "Audit passed. Both groups are at 90% or higher, and you fixed it with better data.";
        Progress.done("audit");
      } else
        $("msg").textContent =
          `Audit failed. The model is ${Math.round(a * 100) - Math.round(z * 100)} points worse on night photos. Look at the outlined night photos, then change the training set and try again.`;
      b.removeAttribute("aria-disabled");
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
sorter(
  document.getElementById("keeps"),
  ["OK to paste", "Keep it out"],
  [
    ["Your question about how volcanoes form", 0, "It does not identify anyone."],
    ["A list of your classmates and their grades", 1, "Grades are private, even if you mean well."],
    [
      "Your own practice paragraph, with no names in it",
      0,
      "It is your work and it does not identify anyone. Check that your class allows it.",
    ],
    ["A screenshot of a group chat", 1, "The other people in it did not agree to share it."],
    ["Your home address, to plan a walk", 1, "Use the name of your town or a public place instead."],
  ],
  "Think about who it is about, and whether they agreed.",
  "keep",
);
builder({
  boxes: ["c1", "c2", "c3", "c4"],
  out: "cbuilt",
  count: "ccount",
  copy: "ccopy",
  copied: "ccopied",
  empty: "Fill in a box to start.",
  finished: "All 4 parts are in. Your teacher may want a different format, so ask.",
  task: "credit",
  make: ([tool, when, what, mine]) =>
    [
      tool || when || what ? dot(`I used ${tool || "..."} on ${when || "..."} to ${what || "..."}`) : "",
      mine && dot("I " + mine),
    ]
      .filter(Boolean)
      .join("\n"),
});
