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
  {
    title: "The Amazon AI that failed women",
    place: "Reported in 2018",
    story:
      "Amazon created a program that reviewed and scored job resumes. However, the program developed a bias against women for technical roles. Since Amazon couldn't guarantee the program wouldn't find other ways to discriminate, the program was shut down.",
    evidence: [
      [
        "The job",
        "The AI was built to search the web for applicant resumes and score the resumes from one to five stars.",
      ],
      [
        "What it learned from",
        "It learned patterns and terms found within resumes submitted to Amazon over a ten-year period.",
      ],
      [
        "What was unfair",
        "Resumes that named two all-women's colleges or had the word \"women's\" were scored lower.",
      ],
      [
        "How it ended",
        "Amazon shut down the project, but kept a version that was able to perform basic tasks like removing duplicate profiles.",
      ],
    ],
    question: [
      "What was the main cause?",
      [
        "The system was programmed to give female applicants lower scores and favor male applicants",
        "The system evaluated every resume randomly",
        "The AI was trained on past resumes submitted to Amazon, most of which came from men",
      ],
      2,
      "The program learned how to decide which resumes were preferable based on its training data, which mostly consisted of male resumes.",
    ],
    second: [
      "How could they have caught it sooner?",
      [
        "Asking more women to apply for technical jobs",
        "Checking the old resumes that the AI would learn from and testing the program",
        "Making the AI score resumes faster so problems show up sooner",
      ],
      1,
      "Checking the training data and running simple tests early would show a clear bias.",
    ],
    source: "Dastin, Reuters (2018); MIT Technology Review (2018)",
  },
];
