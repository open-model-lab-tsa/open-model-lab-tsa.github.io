const TASKS = {
  neuron: ["Train a neuron", 100],
  text: ["Train a language model", 150],
  quiz1: ["Fundamentals quiz", 50],
  case1: ["Solve the case files", 150],
  audit: ["Fix a biased model", 200],
  quiz3: ["Honest use quiz", 50],
};
const RANKS = [
  [0, "Intern"],
  [100, "Model Trainer"],
  [300, "Investigator"],
  [500, "Auditor"],
  [700, "Lead AI Engineer"],
];
const badge = (rank) => `badges/${rank.toLowerCase().replaceAll(" ", "-")}.png`;
const Progress = {
  load() {
    try {
      return JSON.parse(localStorage.getItem("oml") || "{}");
    } catch {
      return this.mem || {};
    }
  },
  save(p) {
    this.mem = p;
    try {
      localStorage.setItem("oml", JSON.stringify(p));
    } catch {}
  },
  done(id) {
    const p = this.load();
    if (!p[id]) {
      p[id] = true;
      this.save(p);
      header();
      say(`${TASKS[id][0]} complete: +${TASKS[id][1]} XP`);
    }
  },
  xp() {
    const p = this.load();
    return Object.keys(TASKS).reduce((s, k) => s + (p[k] ? TASKS[k][1] : 0), 0);
  },
  rank() {
    const x = this.xp();
    return RANKS.filter((r) => x >= r[0]).pop()[1];
  },
  code() {
    const p = this.load();
    return Object.keys(TASKS)
      .map((k) => (p[k] ? 1 : 0))
      .join("");
  },
  use(code) {
    if (!/^[01]{6}$/.test(code)) return false;
    const p = {};
    Object.keys(TASKS).forEach((k, i) => {
      if (code[i] === "1") p[k] = true;
    });
    this.save(p);
    return true;
  },
};
const PAGES = [
  ["fundamentals.html", "1 Fundamentals"],
  ["casefiles.html", "2 Case files"],
  ["audit.html", "3 Bias audit"],
  ["dashboard.html", "My progress"],
  ["references.html", "References"],
];
function header() {
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelector("header.site").innerHTML =
    `<div class="wrap"><a class="brand" href="index.html">Open Model Lab</a>${PAGES.map(([u, t]) => `<a href="${u}"${u === here ? ' aria-current="page"' : ""}>${t}</a>`).join("")}<span class="xp" title="${Progress.rank()}">${Progress.xp()} XP</span></div>`;
}
function say(t) {
  let b = document.getElementById("toast");
  if (!b) {
    b = document.createElement("div");
    b.id = "toast";
    b.setAttribute("role", "status");
    b.style.cssText =
      "position:fixed;left:20px;bottom:20px;background:#ffd447;color:#16211d;font-weight:700;padding:14px 20px;z-index:9;border:3px solid #16211d";
    document.body.append(b);
  }
  b.textContent = t;
  b.hidden = false;
  clearTimeout(b.t);
  b.t = setTimeout(() => (b.hidden = true), 4500);
}
// qs: [question, options, index of right answer, why]. onPass is a task id or a function.
function quiz(el, qs, onPass) {
  let right = new Set();
  qs.forEach(([q, opts, ans, why], n) => {
    const f = document.createElement("fieldset"),
      w = document.createElement("p");
    f.innerHTML = `<legend>${n + 1}. ${q}</legend>`;
    w.setAttribute("aria-live", "polite");
    opts.forEach((o, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "opt";
      b.textContent = o;
      b.onclick = () => {
        b.classList.add(i === ans ? "right" : "wrong");
        if (i === ans) {
          w.textContent = "Right. " + why;
          right.add(n);
          [...f.querySelectorAll("button")].forEach((x) => (x.disabled = true));
          if (right.size === qs.length) typeof onPass === "function" ? onPass() : Progress.done(onPass);
        } else w.textContent = "Not that one. Try again.";
      };
      f.append(b);
    });
    f.append(w);
    el.append(f);
  });
}
header();
