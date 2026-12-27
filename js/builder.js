// Four boxes that build a piece of text. Used for the prompt and the credit note.
const tidy = (s) => s.trim().replace(/\s+/g, " "),
  dot = (s) => (/[.!?]$/.test(s) ? s : s + "."),
  cap = (s) => s[0].toUpperCase() + s.slice(1);
function builder({ boxes, out, count, copy, copied, empty, finished, make, blocked, task }) {
  const $ = (id) => document.getElementById(id),
    values = () => boxes.map((b) => tidy($(b).value));
  const update = () => {
    const v = values(),
      text = make(v),
      short = boxes.map((_, i) => i + 1).filter((i) => v[i - 1].length < 2),
      stop = blocked ? blocked(v) : false,
      note = short.length ? `${4 - short.length} of 4 parts` : finished;
    $(out).textContent = text || empty;
    if ($(count).textContent !== note) $(count).textContent = note;
    $(copied).textContent = "";
    text ? $(copy).removeAttribute("aria-disabled") : $(copy).setAttribute("aria-disabled", "true");
    if (!short.length && !stop) Progress.done(task);
  };
  boxes.forEach((b) => ($(b).oninput = update));
  $(copy).onclick = async () => {
    if (!make(values())) return;
    try {
      await navigator.clipboard.writeText($(out).textContent);
      $(copied).textContent = "Copied.";
    } catch {
      getSelection().selectAllChildren($(out));
      $(copied).textContent = "Selected. Press Ctrl+C or Cmd+C to copy.";
    }
  };
  addEventListener("pageshow", update); // the browser may refill the boxes after Back
  update();
}
