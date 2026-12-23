{
  const box = document.getElementById("case"),
    solved = new Set();
  CASES.forEach((c, n) => {
    const d = document.createElement("article");
    d.innerHTML = `<div class="two"><div><h2>${c.title}</h2><p class="small">${c.place}</p><p>${c.story}</p><p class="small">Source: ${c.source}</p></div><div class="bench"><h3>Evidence</h3>${c.evidence.map(([t, b]) => `<details><summary>${t}</summary><p style="margin:.6em 0 0">${b}</p></details>`).join("")}</div></div><h3 style="margin-top:34px">Your finding</h3><div class="q"></div>`;
    box.append(d);
    quiz(d.querySelector(".q"), [c.question, c.second], () => {
      solved.add(n);
      if (solved.size === CASES.length) Progress.done("case1");
    });
  });
}
