// Activities on the Practical AI tools page.
sorter(
  document.getElementById("picks"),
  ["Chatbot", "Translator", "Speech to text", "Image generator", "Not a job for AI"],
  [
    ["Turn a recorded interview into notes", 2, "Then check the names and numbers against the recording."],
    [
      "Get the main idea of a news article in Spanish",
      1,
      "Ask someone who speaks Spanish if a detail matters.",
    ],
    ["Get quizzed on cell division before a test", 0, "Check its answers against your notes."],
    ["Try out three ideas for a stage set", 3, "Tell people the pictures are AI-made."],
    ["Decide if a rash needs a doctor", 4, "Ask a parent, the school nurse or a doctor."],
  ],
  "Not the best fit. Look at the table again.",
  "pick",
);
builder({
  boxes: ["p1", "p2", "p3", "p4"],
  out: "built",
  count: "pcount",
  copy: "copy",
  copied: "copied",
  empty: "Fill in a box to start.",
  finished: "All 4 parts are in. Could a stranger follow it?",
  task: "prompt",
  make: ([task, who, shape, facts]) =>
    [
      task && dot(cap(task)),
      who && dot("This is for " + who),
      shape && dot("Format: " + shape),
      facts && dot(cap(facts)),
    ]
      .filter(Boolean)
      .join("\n"),
  blocked: (v) => {
    const found = v.some((t) =>
      /\S+@\S+\.\S+|(?:^|[^\d-])(?:\+?1[\s.-]?)?(?:\(\d{3}\)\s?|\d{3}[\s.-]?)\d{3}[\s.-]?\d{4}(?![\d-])/.test(
        t,
      ),
    );
    const warn = found
      ? "That looks like an email address or a phone number. Take private details out before you use a prompt."
      : "";
    const el = document.getElementById("private");
    if (el.textContent !== warn) el.textContent = warn;
    return found;
  },
});
sorter(
  document.getElementById("claims"),
  ["Matches", "Wrong", "Not in the study notes"],
  [
    ["Gender Shades tested three AI systems.", 0, "The second line says the same thing."],
    [
      "The systems were wrong on up to 3.47% of darker-skinned women.",
      1,
      "It was 34.7%. A moved decimal point is easy to miss, so check every number.",
    ],
    [
      "Lighter-skinned men had the highest error rate.",
      1,
      "Darker-skinned women did. For lighter-skinned men, it was never above 0.8%.",
    ],
    ["The systems were matching faces to police photos.", 1, "They were guessing gender from a photo."],
    [
      "After the study, all three companies paid a fine.",
      2,
      "Nothing here says that. If you cannot find it in a source, do not use it.",
    ],
  ],
  "Look at the study again.",
  "check",
);
