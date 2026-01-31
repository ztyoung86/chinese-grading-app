export interface GradingRule {
  id: string;
  questionTitle: string;
  questionDescription: string;
  criteria: Criterion[];
  totalScore: number;
  createdAt: string;
}

export interface Criterion {
  id: string;
  title: string;
  description: string;
  score: number;
}

export interface StudentAnswer {
  id: string;
  studentName: string;
  imageFile: File;
  imageUrl: string;
  score?: number;
  feedback?: string;
  status: 'pending' | 'grading' | 'completed' | 'error';
  error?: string;
}

export interface GradingResult {
  score: number;
  feedback: string;
  details: CriterionScore[];
}

export interface CriterionScore {
  criterionId: string;
  score: number;
  comment: string;
}
