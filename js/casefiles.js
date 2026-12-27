{
  const box = document.getElementById("case"),
    solved = new Set();
  CASES.forEach((c, n) => {
    const d = document.createElement("article");
    d.innerHTML = `<div class="two"><div><h3 class="big">${c.title}</h3><p class="small">${c.place}</p><p>${c.story}</p><p class="small">Source: <a href="references.html">${c.source}</a></p></div><div class="bench"><h4 class="h3">Evidence</h4>${c.evidence.map(([t, b]) => `<details><summary>${t}</summary><p style="margin:.6em 0 0">${b}</p></details>`).join("")}</div></div><h4 class="h3" style="margin-top:34px">Your finding</h4><div class="q"></div>`;
    box.append(d);
    quiz(d.querySelector(".q"), [c.question, c.second], () => {
      solved.add(n);
      if (solved.size === CASES.length) Progress.done("case1");
    });
  });
}
