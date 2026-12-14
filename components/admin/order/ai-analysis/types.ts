export type AnalysisSections = {
  summary: string;
  paragraphs: string[];
  questions: string[];
  conclusion: string;
};

export type AiAnalysisModalProps = {
  explanation: string;
  onClose: () => void;
};

export type AiAnalysisContentProps = {
  explanation: string;
};
