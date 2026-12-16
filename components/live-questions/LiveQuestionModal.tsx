// components/live-questions/LiveQuestionModal.tsx
"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, Zap, Trophy } from "lucide-react";
import type {
  LiveQuestionPublic,
  AnswerResult,
} from "@/apis/live-questions/types";

interface LiveQuestionModalProps {
  question: LiveQuestionPublic;
  onAnswer: (questionId: string, answer: string) => void;
  hasAnswered: boolean;
  result: AnswerResult | null;
  onDismiss: () => void;
}

const OPTION_LABELS = ["A", "B", "C", "D"];
const OPTION_COLORS = [
  { base: "#EEF2FF", active: "#6366F1", text: "#4338CA" },
  { base: "#FFF7ED", active: "#F97316", text: "#C2410C" },
  { base: "#F0FDF4", active: "#22C55E", text: "#15803D" },
  { base: "#FDF4FF", active: "#A855F7", text: "#7E22CE" },
];

export function LiveQuestionModal({
  question,
  onAnswer,
  hasAnswered,
  result,
  onDismiss,
}: LiveQuestionModalProps) {
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (optionId: string) => {
    if (hasAnswered) return;
    setSelected(optionId);
    onAnswer(question.id, optionId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      <div
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border bg-white shadow-2xl"
        style={{ borderColor: "#EDE0FB" }}
      >
        {/* Header */}
        <div
          className="px-6 py-4"
          style={{ background: "linear-gradient(135deg, #3A0CA3, #7C3AED)" }}
        >
          <div className="flex items-center gap-2 mb-1">
            <Zap size={16} className="text-yellow-300" />
            <span className="text-[12px] font-bold text-yellow-200 uppercase tracking-wide">
              Live Question
            </span>
          </div>
          <p className="text-white font-semibold text-[16px] leading-snug">
            {question.questionText}
          </p>
        </div>

        <div className="p-5">
          {!hasAnswered ? (
            /* ── Option buttons ── */
            <div className="grid grid-cols-2 gap-3">
              {question.options.map((opt, i) => {
                const c = OPTION_COLORS[i % 4];
                const isSelected = selected === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelect(opt.id)}
                    className="flex items-center gap-3 rounded-2xl border-2 p-4 text-left font-semibold transition-all hover:scale-[1.02]"
                    style={{
                      background: isSelected ? c.active : c.base,
                      borderColor: isSelected ? c.active : c.base,
                      color: isSelected ? "#fff" : c.text,
                    }}
                  >
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-extrabold"
                      style={{
                        background: isSelected
                          ? "rgba(255,255,255,0.3)"
                          : c.active,
                        color: "#fff",
                      }}
                    >
                      {OPTION_LABELS[i]}
                    </span>
                    <span className="text-[14px] leading-tight">
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : result ? (
            /* ── Result ── */
            <div className="text-center py-4">
              <div
                className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full"
                style={{
                  background: result.isCorrect ? "#F0FDF4" : "#FFF1F2",
                }}
              >
                {result.isCorrect ? (
                  <CheckCircle2 size={32} style={{ color: "#16A34A" }} />
                ) : (
                  <XCircle size={32} style={{ color: "#DC2626" }} />
                )}
              </div>

              <h3
                className="text-[20px] font-extrabold mb-1"
                style={{ color: result.isCorrect ? "#16A34A" : "#DC2626" }}
              >
                {result.isCorrect ? "Correct! 🎉" : "Incorrect"}
              </h3>

              {result.isCorrect && result.xpAwarded > 0 && (
                <p
                  className="text-[14px] font-semibold mb-1"
                  style={{ color: "#3A0CA3" }}
                >
                  +{result.xpAwarded} XP earned
                </p>
              )}

              {result.rank && (
                <div
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-semibold"
                  style={{ background: "#FEF9C3", color: "#854D0E" }}
                >
                  <Trophy size={14} />
                  Rank #{result.rank}
                </div>
              )}

              <button
                type="button"
                onClick={onDismiss}
                className="mt-5 w-full rounded-full py-2.5 text-[13.5px] font-semibold text-white"
                style={{
                  background: "linear-gradient(135deg, #3A0CA3, #7C3AED)",
                }}
              >
                Close
              </button>
            </div>
          ) : (
            /* ── Waiting for result ── */
            <div className="flex flex-col items-center py-6 text-center">
              <div className="mb-3 flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-2 w-2 animate-bounce rounded-full bg-[#3A0CA3]"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
              <p className="text-[14px]" style={{ color: "#6B7280" }}>
                Answer submitted — waiting for results…
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
