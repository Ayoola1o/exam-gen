function parseObjective(text, meta) {
  const questions = text.split(/\d+\./).filter(q => q.trim());

  return questions.map(q => {
    const lines = q.trim().split("\n");

    // First line is the question
    const questionText = lines[0].trim();

    const options = [];
    let correctAnswer = "";

    lines.slice(1).forEach(line => {
      // Match options: (a) Option1, A. Option1, (B) Option2
      const optMatch = line.match(/^\(?([a-dA-D])\)?[.)]\s*(.+)/);
      if (optMatch) {
        options.push(optMatch[2].trim());
      }

      // Match correct answer line: Answer: B or Answer B
      const ansMatch = line.match(/Answer[:\s]+([a-dA-D])/i);
      if (ansMatch) {
        correctAnswer = ansMatch[1].toUpperCase();
      }
    });

    return {
      classLevel: meta.classLevel || "Unknown",
      term: meta.term || "Unknown",
      examType: "Objectives",
      subject: meta.subject || "Unknown",
      questionText,
      questionType: "multiple-choice",
      difficulty: "medium",
      points: 1,
      correctAnswer,          // ✅ fixed
      options: options.join("|"),
    };
  });
}

function parseTheory(text, meta) {
  const questions = text.split(/\d+\./).filter((q) => q.trim());

  return questions.map((q) => {
    const questionText = q.trim();

    return {
      classLevel: meta.classLevel,
      term: meta.term,
      examType: "Theory",
      subject: meta.subject,
      questionText,
      questionType: "theory",
      difficulty: "medium",
      points: 10,
    };
  });
}

function toCSV(data) {
  const headers = Object.keys(data[0]).join(",");
  const rows = data.map((obj) =>
    Object.values(obj)
      .map((v) => `"${v}"`)
      .join(","),
  );
  return [headers, ...rows].join("\n");
}

module.exports = { parseObjective, parseTheory, toCSV };
