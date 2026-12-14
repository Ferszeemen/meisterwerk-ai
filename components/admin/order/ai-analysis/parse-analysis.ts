import type { AnalysisSections } from "./types";

export function getShortReason(reason: string): string {
  const normalized = reason.trim().replace(/\s+/g, " ");

  const match = normalized.match(/^[\s\S]*?[.!?](?=\s|$)/);

  return match ? match[0].trim() : normalized;
}

function extractConclusion(text: string): {
  text: string;
  conclusion: string;
} {
  const match = text.match(/(?:^|\n)\s*Fazit\s*:\s*/i);

  if (!match || match.index === undefined) {
    return {
      text,
      conclusion: "",
    };
  }

  return {
    text: text.slice(0, match.index).trim(),
    conclusion: text.slice(match.index + match[0].length).trim(),
  };
}

function extractQuestions(text: string): {
  explanation: string;
  questions: string[];
  conclusion: string;
} {
  const firstQuestion = text.search(/(?:^|\s)1\)\s/);

  if (firstQuestion < 0) {
    return {
      explanation: text,
      questions: [],
      conclusion: "",
    };
  }

  const explanation = text
    .slice(0, firstQuestion)
    .replace(/\bOffene Fragen\s*:\s*$/i, "")
    .trim();

  const numberedText = text.slice(firstQuestion).trim();

  const questions = numberedText
    .split(/(?:^|\s)\d+\)\s/)
    .map((part) => part.trim())
    .filter(Boolean);

  let conclusion = "";

  if (questions.length > 0) {
    const lastIndex = questions.length - 1;
    const lastQuestion = questions[lastIndex];

    const conclusionMatch = lastQuestion.match(
      /(?:\n\s*\n|\s+)(?=(?:Da mehrere|Daher|Deshalb|Insgesamt|Zusammenfassend|Aus diesen Gründen)\b)/i,
    );

    if (conclusionMatch && conclusionMatch.index !== undefined) {
      conclusion = lastQuestion.slice(conclusionMatch.index).trim();

      questions[lastIndex] = lastQuestion
        .slice(0, conclusionMatch.index)
        .trim();
    }
  }

  return {
    explanation,
    questions: questions.filter(Boolean),
    conclusion,
  };
}

export function parseAnalysis(explanation: string): AnalysisSections {
  const normalized = explanation.trim().replace(/\r\n?/g, "\n");

  if (!normalized) {
    return {
      summary: "",
      paragraphs: [],
      questions: [],
      conclusion: "",
    };
  }

  const summary = getShortReason(normalized);

  const remaining = normalized.slice(summary.length).trim();

  const explicitConclusion = extractConclusion(remaining);

  const parsedQuestions = extractQuestions(explicitConclusion.text);

  const paragraphs = parsedQuestions.explanation
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return {
    summary,
    paragraphs,
    questions: parsedQuestions.questions,
    conclusion: explicitConclusion.conclusion || parsedQuestions.conclusion,
  };
}
