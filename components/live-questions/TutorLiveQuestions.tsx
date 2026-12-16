// components/live-questions/TutorLiveQuestions.tsx
"use client";

import { useState } from "react";
import { Zap, Send, Lock, Users, Trophy, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useLiveQuestions } from "@/hooks/useLiveQuestions";
import {
  useCreateLiveQuestionMutation,
  useCloseLiveQuestionMutation,
} from "@/apis/live-questions/liveQuestionsService";
import type { LiveQuestionPublic } from "@/apis/live-questions/types";

const DEFAULT_OPTIONS = [
  { id: "a", text: "" },
  { id: "b", text: "" },
  { id: "c", text: "" },
  { id: "d", text: "" },
];

export function TutorLiveQuestions({ topicId }: { topicId: string }) {
  const { connected, activeQuestions, answerCounts, leaderboards } =
    useLiveQuestions({ topicId });

  const [createQuestion, { isLoading: creating }] =
    useCreateLiveQuestionMutation();
  const [closeQuestion, { isLoading: closing }] =
    useCloseLiveQuestionMutation();

  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [correctOption, setCorrectOption] = useState("a");
  const [showForm, setShowForm] = useState(false);

  const handleCreate = async () => {
    if (!questionText.trim()) return toast.error("Enter a question");
    const filled = options.filter((o) => o.text.trim());
    if (filled.length < 2) return toast.error("At least 2 options required");

    try {
      await createQuestion({
        topicId,
        type: "MULTIPLE_CHOICE",
        questionText: questionText.trim(),
        options: options.map((o) => ({ id: o.id, text: o.text.trim() })),
        correctOptionId: correctOption,
      }).unwrap();
      toast.success("Question is live! 🎯");
      setQuestionText("");
      setOptions(DEFAULT_OPTIONS);
      setShowForm(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create question");
    }
  };

  const handleClose = async (questionId: string) => {
    try {
      await closeQuestion(questionId).unwrap();
      toast.success("Question closed");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to close question");
    }
  };

  return (
    <div>
      {/* Connection status */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${connected ? "animate-pulse" : ""}`}
            style={{ background: connected ? "#22C55E" : "#9CA3AF" }}
          />
          <span
            className="text-[12.5px] font-medium"
            style={{ color: "#6B7280" }}
          >
            {connected ? "Live — connected" : "Connecting…"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12.5px] font-semibold text-white"
          style={{ background: "linear-gradient(135deg, #3A0CA3, #7C3AED)" }}
        >
          <Zap size={14} />
          {showForm ? "Cancel" : "Launch live question"}
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div
          className="mb-6 rounded-2xl border bg-white p-5"
          style={{ borderColor: "#EDE0FB" }}
        >
          <label
            className="mb-1.5 block text-[13px] font-semibold"
            style={{ color: "#0e1430" }}
          >
            Question
          </label>
          <textarea
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            rows={2}
            placeholder="What does CSS stand for?"
            className="mb-4 w-full rounded-xl border px-3 py-2.5 text-[14px] outline-none focus:border-[#3A0CA3]"
            style={{ borderColor: "#EDE0FB" }}
          />

          <label
            className="mb-2 block text-[13px] font-semibold"
            style={{ color: "#0e1430" }}
          >
            Options — pick the correct one
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {options.map((opt, i) => {
              const isCorrect = correctOption === opt.id;
              return (
                <div key={opt.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCorrectOption(opt.id)}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[12px] font-extrabold transition-all ${
                      isCorrect ? "text-white" : ""
                    }`}
                    style={{
                      background: isCorrect ? "#16A34A" : "#F5EEFE",
                      color: isCorrect ? "#fff" : "#3A0CA3",
                    }}
                    title={isCorrect ? "Correct answer" : "Mark as correct"}
                  >
                    {opt.id.toUpperCase()}
                  </button>
                  <input
                    value={opt.text}
                    onChange={(e) => {
                      const next = [...options];
                      next[i] = { ...opt, text: e.target.value };
                      setOptions(next);
                    }}
                    placeholder={`Option ${opt.id.toUpperCase()}`}
                    className="flex-1 rounded-lg border px-3 py-2 text-[13.5px] outline-none focus:border-[#3A0CA3]"
                    style={{
                      borderColor: isCorrect ? "#16A34A" : "#EDE0FB",
                      background: isCorrect ? "#F0FDF4" : "#fff",
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleCreate}
              disabled={creating}
              className="flex items-center gap-2 rounded-full px-5 py-2 text-[13px] font-semibold text-white disabled:opacity-50"
              style={{ background: "#3A0CA3" }}
            >
              {creating ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Send size={14} />
              )}
              {creating ? "Launching…" : "Launch to students"}
            </button>
          </div>
        </div>
      )}

      {/* Active questions */}
      {activeQuestions.length > 0 ? (
        <div className="flex flex-col gap-4">
          {activeQuestions.map((q: LiveQuestionPublic) => {
            const count = answerCounts[q.id] ?? 0;
            const board = leaderboards[q.id];
            return (
              <div
                key={q.id}
                className="rounded-2xl border bg-white p-5"
                style={{ borderColor: "#EDE0FB" }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-lg text-[11px]"
                        style={{ background: "#FEF9C3", color: "#854D0E" }}
                      >
                        <Zap size={13} />
                      </span>
                      <span
                        className="text-[12px] font-bold"
                        style={{ color: "#854D0E" }}
                      >
                        LIVE
                      </span>
                    </div>
                    <p
                      className="text-[15px] font-semibold"
                      style={{ color: "#0e1430" }}
                    >
                      {q.questionText}
                    </p>
                    <div
                      className="mt-1.5 flex items-center gap-1.5 text-[12.5px]"
                      style={{ color: "#6B7280" }}
                    >
                      <Users size={13} />
                      {count} {count === 1 ? "answer" : "answers"}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleClose(q.id)}
                    disabled={closing}
                    className="flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-white disabled:opacity-50"
                    style={{ background: "#DC2626" }}
                  >
                    <Lock size={12} />
                    Close
                  </button>
                </div>

                {/* Live leaderboard */}
                {board && board.entries.length > 0 && (
                  <div className="mt-4">
                    <div
                      className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold"
                      style={{ color: "#3A0CA3" }}
                    >
                      <Trophy size={13} />
                      Leaderboard
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {board.entries.map((entry) => (
                        <div
                          key={entry.userId}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-1.5"
                          style={{
                            background: entry.isCorrect ? "#F0FDF4" : "#F9FAFB",
                          }}
                        >
                          <span
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                            style={{
                              background:
                                entry.rank <= 3 ? "#FEF9C3" : "#F5EEFE",
                              color: entry.rank <= 3 ? "#854D0E" : "#3A0CA3",
                            }}
                          >
                            {entry.rank}
                          </span>
                          <span
                            className="flex-1 text-[13px]"
                            style={{ color: "#374151" }}
                          >
                            {entry.firstName} {entry.lastName}
                          </span>
                          {entry.isCorrect && (
                            <span
                              className="text-[12px] font-semibold"
                              style={{ color: "#16A34A" }}
                            >
                              +{entry.xpAwarded} XP
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-12 text-center">
          <p className="text-[14px]" style={{ color: "#9CA3AF" }}>
            No active questions. Launch one to engage your students.
          </p>
        </div>
      )}
    </div>
  );
}
