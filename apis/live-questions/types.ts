// apis/live-questions/types.ts

export type LiveQuestionType = "MULTIPLE_CHOICE" | "OPEN_ENDED";
export type LiveQuestionStatus = "ACTIVE" | "CLOSED";

export interface LiveQuestionOption {
  id: string; // "a" | "b" | "c" | "d"
  text: string;
}

/** Question as broadcast to students — correctOptionId is stripped server-side */
export interface LiveQuestionPublic {
  id: string;
  topicId: string;
  type: LiveQuestionType;
  questionText: string;
  options: LiveQuestionOption[];
  status: LiveQuestionStatus;
  createdAt: string;
}

/** Question as seen by the tutor (includes correctOptionId) */
export interface LiveQuestionTutor extends LiveQuestionPublic {
  correctOptionId: string | null;
}

export interface LiveLeaderboardEntry {
  userId: string;
  firstName: string;
  lastName: string;
  avatar: string | null;
  isCorrect: boolean;
  answeredAt: string;
  xpAwarded: number;
  rank: number;
}

export interface LiveLeaderboard {
  questionId: string;
  entries: LiveLeaderboardEntry[];
}

export interface CreateLiveQuestionPayload {
  topicId: string;
  type: LiveQuestionType;
  questionText: string;
  options?: { id: string; text: string }[];
  correctOptionId?: string; // required for MULTIPLE_CHOICE
}

export interface SubmitAnswerPayload {
  questionId: string;
  answer: string; // option id ("a"-"d") or open-ended text
}

export interface AnswerResult {
  questionId: string;
  isCorrect: boolean;
  xpAwarded: number;
  rank: number | null;
}

export interface LiveQuestionError {
  questionId: string | null;
  message: string;
  code: string;
}

/** Student's own answer for a question */
export interface LiveAnswer {
  id: string;
  questionId: string;
  userId: string;
  answer: string;
  isCorrect: boolean | null; // null until graded (open-ended)
  xpAwarded: number;
  gradedAt: string | null;
  createdAt: string;
}
