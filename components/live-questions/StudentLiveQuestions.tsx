// components/live-questions/StudentLiveQuestions.tsx
"use client";

import { useState } from "react";
import { useLiveQuestions } from "@/hooks/useLiveQuestions";
import { LiveQuestionModal } from "./LiveQuestionModal";

/**
 * Mount on the student course page. Shows a popup whenever the tutor
 * launches a live question, and handles the answer/result flow.
 */
export function StudentLiveQuestions({ topicId }: { topicId: string }) {
  const { activeQuestions, myAnswers, lastResult, submitAnswer, clearResult } =
    useLiveQuestions({ topicId, asStudent: true });

  // Student can only see one popup at a time — first unanswered, else first active
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const visibleQuestion =
    activeQuestions.find((q) => !dismissed.has(q.id) && !myAnswers[q.id]) ??
    activeQuestions.find((q) => !dismissed.has(q.id)) ??
    null;

  const resultForQuestion =
    visibleQuestion && lastResult?.questionId === visibleQuestion.id
      ? lastResult
      : null;

  const handleDismiss = (questionId: string) => {
    setDismissed((prev) => new Set(prev).add(questionId));
    if (resultForQuestion) clearResult();
  };

  if (!visibleQuestion) return null;

  return (
    <LiveQuestionModal
      key={visibleQuestion.id}
      question={visibleQuestion}
      onAnswer={submitAnswer}
      hasAnswered={!!myAnswers[visibleQuestion.id]}
      result={resultForQuestion}
      onDismiss={() => handleDismiss(visibleQuestion.id)}
    />
  );
}
