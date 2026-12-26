{
  const $ = (id) => document.getElementById(id),
    total = Object.values(TASKS).reduce((s, t) => s + t[1], 0),
    where = {
      neuron: "fundamentals.html",
      text: "fundamentals.html",
      quiz1: "fundamentals.html",
      case1: "casefiles.html",
      audit: "audit.html",
      quiz3: "audit.html",
    };
  function draw() {
    const p = Progress.load(),
      x = Progress.xp(),
      next = RANKS.find((r) => r[0] > x);
    $("rank").textContent = Progress.rank();
    $("badges").innerHTML = RANKS.map(([need, name]) => {
      const earned = x >= need;
      return `<li class="${earned ? "" : "locked"}"><img src="${badge(name)}" width="150" height="150" alt="${name} badge, ${earned ? "earned" : "not earned yet"}"><span>${earned ? "Earned" : `${need} XP`}</span></li>`;
    }).join("");
    $("xp").textContent =
      `${x} of ${total} XP` +
      (next ? `. ${next[0] - x} more to become ${next[1]}.` : ". You finished everything.");
    $("xb").style.width = (x / total) * 100 + "%";
    $("code").textContent = Progress.code();
    $("list").innerHTML =
      "<tr><th>Activity</th><th>XP</th><th>Status</th></tr>" +
      Object.entries(TASKS)
        .map(
          ([k, [n, v]]) =>
            `<tr><td><a href="${where[k]}">${n}</a></td><td>${v}</td><td>${p[k] ? "Done" : "Not yet"}</td></tr>`,
        )
        .join("");
    $("cert").disabled = x < total;
    $("cnote").textContent = x < total ? "Finish all six activities to unlock it." : "";
    header();
  }
  $("use").onclick = () => {
    const ok = Progress.use($("in").value.trim());
    $("cm").textContent = ok
      ? "Progress loaded."
      : "That code does not work. It should be six digits, each 0 or 1.";
    if (ok) draw();
  };
  $("cert").onclick = () => {
    const c = document.createElement("canvas");
    c.width = 1400;
    c.height = 990;
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, 1400, 990);
    g.strokeStyle = "#dfe9e4";
    for (let i = 0; i < 1400; i += 35) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 990);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i);
      g.lineTo(1400, i);
      g.stroke();
    }
    g.lineWidth = 12;
    g.strokeStyle = "#0a6847";
    g.strokeRect(30, 30, 1340, 930);
    g.fillStyle = "#16211d";
    g.font = "800 92px Bricolage";
    g.fillText("Lead AI Engineer", 110, 230);
    g.font = "800 60px Bricolage";
    g.fillStyle = "#0a6847";
    g.fillText($("who").value.trim() || "Open Model Lab student", 110, 380);
    g.fillStyle = "#16211d";
    g.font = "34px Atkinson";
    [
      "trained a neuron and a language model, investigated real AI failures,",
      "and found and fixed bias in an image model.",
    ].forEach((t, i) => g.fillText(t, 110, 470 + i * 50));
    g.fillText("Open Model Lab, " + new Date().toLocaleDateString("en-US", { dateStyle: "long" }), 110, 860);
    const a = document.createElement("a");
    a.download = "open-model-lab-certificate.png";
    a.href = c.toDataURL("image/png");
    a.click();
  };
  draw();
}
