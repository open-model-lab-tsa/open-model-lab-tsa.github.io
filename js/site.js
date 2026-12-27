// Each activity: name, XP and where it is. Order is the order students do them in.
const TASKS = {
  neuron: ["Be the neuron", 100, "fundamentals.html"],
  text: ["Train a language model", 150, "fundamentals.html"],
  quiz1: ["Fundamentals quiz", 50, "fundamentals.html"],
  pick: ["Pick the right tool", 50, "casefiles.html"],
  prompt: ["Write a better prompt", 50, "casefiles.html"],
  case1: ["Solve the case files", 150, "casefiles.html"],
  check: ["Check an AI answer", 100, "casefiles.html"],
  audit: ["Fix a biased model", 200, "audit.html"],
  keep: ["Keep it private", 50, "audit.html"],
  credit: ["Give credit", 50, "audit.html"],
  quiz3: ["Honest use quiz", 50, "audit.html"],
};
const RANKS = [
  [0, "Intern"],
  [100, "Model Trainer"],
  [300, "Investigator"],
  [650, "Auditor"],
  [1000, "Lead AI Engineer"],
];
const badge = (rank) => `badges/${rank.toLowerCase().replaceAll(" ", "-")}.png`;
// Progress codes. No 0, 1, I or O, because they are easy to mix up.
const LETTERS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ",
  checkDigit = (n) => (n * 23 + 11) % 31;
const Progress = {
  load() {
    if (this.mem) return this.mem;
    try {
      const p = JSON.parse(localStorage.getItem("oml"));
      return p && typeof p === "object" ? p : {};
    } catch {
      return {};
    }
  },
  save(p) {
    try {
      localStorage.setItem("oml", JSON.stringify(p));
      this.mem = null;
    } catch {
      this.mem = p; // storage is blocked, so keep it until the page closes
    }
  },
  done(id) {
    const p = this.load();
    if (!p[id]) {
      p[id] = true;
      this.save(p);
      header();
      say(`+${TASKS[id][1]} XP: ${TASKS[id][0]}`);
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
    let n = Object.keys(TASKS).reduce((s, k, i) => s + (p[k] ? 2 ** i : 0), 0),
      out = "";
    n = n * 31 + checkDigit(n);
    for (let i = 0; i < 4; i++) {
      out = LETTERS[n % 32] + out;
      n = Math.floor(n / 32);
    }
    return out;
  },
  use(code) {
    const c = code.trim().toUpperCase(),
      p = this.load(); // keep what is already done on this device
    if (c.length !== 4 || [...c].some((l) => !LETTERS.includes(l))) return false;
    const v = [...c].reduce((s, l) => s * 32 + LETTERS.indexOf(l), 0),
      n = Math.floor(v / 31);
    if (v % 31 !== checkDigit(n) || n >= 2 ** Object.keys(TASKS).length) return false;
    Object.keys(TASKS).forEach((k, i) => Math.floor(n / 2 ** i) % 2 && (p[k] = true));
    this.save(p);
    return true;
  },
};
// Fills in everything on a page that shows progress.
function header() {
  const p = Progress.load(),
    all = Object.entries(TASKS),
    x = document.querySelector("header .xp"),
    here = all.filter(([k]) => document.querySelector(`[data-task="${k}"]`));
  x.textContent = `${Progress.xp().toLocaleString("en-US")} XP`;
  x.title = Progress.rank();
  for (const [k, [, xp]] of here) {
    const s = document.querySelector(`[data-task="${k}"]`);
    s.textContent = p[k] ? `Done. You earned ${xp} XP.` : `${xp} XP`;
    s.classList.toggle("ok", !!p[k]);
  }
  const jump = document.querySelector(".jump");
  if (jump)
    jump.innerHTML = here
      .map(([k, [name]]) => `<li><a href="#${k}">${name}</a>${p[k] ? " <b>Done</b>" : ""}</li>`)
      .join("");
  const left = document.querySelector(".left");
  if (left) {
    const todo = here.filter(([k]) => !p[k]);
    left.innerHTML = todo.length
      ? "Left on this page: " + todo.map(([k, [name]]) => `<a href="#${k}">${name}</a>`).join(", ") + "."
      : "You finished everything on this page.";
  }
}
let toastTimer;
function say(t) {
  const b = document.getElementById("toast");
  b.textContent = t;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (b.textContent = ""), 4500);
}
document.getElementById("toast").onclick = (e) => (e.currentTarget.textContent = "");
addEventListener("pageshow", (e) => e.persisted && header());
// Sort each item into one of a few answers. items: [text, index of right answer, why]
function sorter(el, answers, items, hint, task) {
  const right = new Set();
  items.forEach(([text, ans, why], n) => {
    const f = document.createElement("fieldset"),
      legend = document.createElement("legend"),
      row = document.createElement("div"),
      note = document.createElement("p");
    legend.textContent = text;
    row.className = "pick";
    note.setAttribute("aria-live", "polite");
    answers.forEach((a, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "opt";
      b.textContent = a;
      b.onclick = () => {
        if (right.has(n)) return;
        b.classList.add(i === ans ? "right" : "wrong");
        if (i !== ans) return (note.textContent = hint);
        note.textContent = "Right. " + why;
        right.add(n);
        [...row.children].forEach((x) => x.setAttribute("aria-disabled", "true"));
        if (right.size === items.length) Progress.done(task);
      };
      row.append(b);
    });
    f.append(legend, row, note);
    el.append(f);
  });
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
        if (right.has(n)) return;
        b.classList.add(i === ans ? "right" : "wrong");
        if (i === ans) {
          w.textContent = "Right. " + why;
          right.add(n);
          [...f.querySelectorAll("button")].forEach((x) => x.setAttribute("aria-disabled", "true"));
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
