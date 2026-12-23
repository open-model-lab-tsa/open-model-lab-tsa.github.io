const CASES = [
  {
    title: "The court cases that never happened",
    place: "New York, 2023",
    story:
      "Roberto Mata sued the airline Avianca, saying a serving cart hurt his knee. His lawyers filed a legal document that listed past court cases to support him. The airline's lawyers could not find several of them. Neither could the judge.",
    evidence: [
      [
        "The document",
        "It described court decisions with names, judges and quotes. Six of them did not exist.",
      ],
      [
        "Where they came from",
        "One of the lawyers had used ChatGPT for research. He said he did not know it could make up cases.",
      ],
      ["The double check", "He asked ChatGPT if the cases were real. It said yes."],
      ["The result", "The judge fined the two lawyers and their firm $5,000."],
    ],
    question: [
      "What was the main technical cause?",
      [
        "ChatGPT searched a broken database",
        "ChatGPT wrote text that looked like real cases because that was likely, not because it was true",
        "Someone hacked the document",
      ],
      1,
      "A language model predicts likely words. A made-up case can look exactly like a real one.",
    ],
    second: [
      "Why didn't asking ChatGPT to check itself work?",
      [
        "It uses the same guessing to answer that question",
        "It was not allowed to say no",
        "The lawyers typed it wrong",
      ],
      0,
      "The check has to come from somewhere else, such as a court database.",
    ],
    source: "Mata v. Avianca, Inc., 678 F. Supp. 3d 443 (S.D.N.Y. 2023)",
  },
];
