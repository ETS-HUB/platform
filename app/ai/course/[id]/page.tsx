"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Code2,
  Copy,
  Eye,
  Lightbulb,
  Loader2,
  Lock,
  Menu,
  Sparkles,
  Target,
  X,
  XCircle,
  List,
} from "lucide-react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import toast from "react-hot-toast";

import {
  useGetContentQuery,
  useFetchLessonMutation,
} from "@/apis/ai/aiService";
import type {
  AiModule,
  AiLesson,
  AiLessonBody,
  AiCourseContent,
} from "@/apis/ai/types";

// ── Markdown components ───────────────────────────────────────────────────

const mdComponents: Components = {
  h1: ({ children }) => (
    <h1 className="mb-3 mt-6 text-[20px] font-extrabold text-neutral-900">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-2 mt-5 text-[17px] font-bold text-neutral-900">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-2 mt-4 text-[15px] font-bold text-neutral-800">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="mb-3 text-[15px] leading-relaxed text-neutral-700">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="mb-3 list-disc space-y-1.5 pl-5 text-[15px] text-neutral-700">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-3 list-decimal space-y-1.5 pl-5 text-[15px] text-neutral-700">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-neutral-900">{children}</strong>
  ),
  code: ({ children }) => (
    <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px] font-mono text-purple-700">
      {children}
    </code>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-l-4 border-purple-300 pl-4 italic text-neutral-600">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-5 border-neutral-200" />,
};

// ── Syntax highlight (plain styled pre) ──────────────────────────────────

function SyntaxHighlight({
  code,
  language,
}: {
  code: string;
  language?: string;
}) {
  return (
    <pre
      className="overflow-x-auto rounded-xl p-4 text-[13px] leading-relaxed"
      style={{ background: "#1E1B4B", color: "#E9D5FF" }}
    >
      <code>{code}</code>
    </pre>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h4 className="mb-3 text-[15px] font-semibold text-neutral-900">
        {title}
      </h4>
      {children}
    </section>
  );
}

function LessonBodyView({ body }: { body: AiLessonBody }) {
  const [selectedQuiz, setSelectedQuiz] = useState<Record<string, string>>({});
  const [showSolution, setShowSolution] = useState(false);

  return (
    <div className="space-y-8">
      {/* ── Objectives ── */}
      {body.objectives?.length > 0 && (
        <Section title="Learning objectives">
          <div className="space-y-2.5">
            {body.objectives.map((o, i) => (
              <div
                key={i}
                className="flex items-start gap-3 rounded-lg bg-amber-50/60 px-4 py-3"
              >
                <Target size={16} className="mt-1 shrink-0 text-amber-600" />
                <p className="text-[15px] leading-relaxed text-neutral-700">
                  {o}
                </p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* ── Explanation (markdown) ── */}
      {body.explanation && (
        <div className="space-y-4">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
            {body.explanation}
          </ReactMarkdown>
        </div>
      )}

      {/* ── Key points ── */}
      {body.keyPoints?.length > 0 && (
        <Section title="Key points">
          <div className="rounded-xl border-l-4 border-yellow-400 bg-neutral-50 p-5">
            <ul className="space-y-3">
              {body.keyPoints.map((kp, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-[15px] leading-relaxed text-neutral-700"
                >
                  <Sparkles
                    size={16}
                    className="mt-1 shrink-0 text-yellow-500"
                  />
                  {kp}
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      {/* ── Code example ── */}
      {body.codeExample && (
        <Section title="Code example">
          <div className="overflow-hidden rounded-xl border border-neutral-800">
            <div
              className="flex items-center justify-between bg-neutral-800 px-4 py-2.5"
              style={{ background: "#1E1B4B" }}
            >
              <span
                className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: "#A78BFA" }}
              >
                <Code2 size={12} />
                {body.codeExample.language || "code"}
              </span>
              <button
                type="button"
                onClick={() =>
                  navigator.clipboard?.writeText(body.codeExample!.code)
                }
                className="flex items-center gap-1 text-[11px] font-medium transition-colors hover:text-white"
                style={{ color: "#A78BFA" }}
              >
                <Copy size={12} /> Copy
              </button>
            </div>
            <SyntaxHighlight
              code={body.codeExample.code}
              language={body.codeExample.language}
            />
          </div>
          {body.codeExample.explanation && (
            <p className="mt-3 text-[14px] leading-relaxed text-neutral-500 italic">
              {body.codeExample.explanation}
            </p>
          )}
        </Section>
      )}

      {/* ── Code exercise ── */}
      {body.codeExercise && (
        <Section title="Practice exercise">
          <div
            className="rounded-xl border-2 p-5"
            style={{ borderColor: "#EDE0FB", background: "#FAF7FF" }}
          >
            <p className="mb-4 text-[15px] leading-relaxed text-neutral-700">
              {body.codeExercise.instructions}
            </p>

            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Starter code
            </p>
            <SyntaxHighlight
              code={body.codeExercise.starterCode}
              language="javascript"
            />

            {body.codeExercise.hints?.length > 0 && (
              <div className="mt-4">
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                  Hints
                </p>
                <ul className="space-y-1 text-[14px] text-neutral-600">
                  {body.codeExercise.hints.map((h, i) => (
                    <li key={i} className="flex gap-2">
                      <Lightbulb
                        size={14}
                        className="mt-0.5 shrink-0 text-amber-500"
                      />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Show/hide solution */}
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setShowSolution((v) => !v)}
                className="flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors"
                style={{
                  background: showSolution ? "#E5E7EB" : "#3A0CA3",
                  color: showSolution ? "#374151" : "#fff",
                }}
              >
                <Eye size={13} />
                {showSolution ? "Hide solution" : "Show solution"}
              </button>

              {showSolution && (
                <div className="mt-3">
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    Solution
                  </p>
                  <SyntaxHighlight
                    code={body.codeExercise.solution}
                    language="javascript"
                  />
                </div>
              )}
            </div>
          </div>
        </Section>
      )}

      {/* ── Quiz ── */}
      {(body.quiz?.questions?.length ?? 0) > 0 && (
        <Section title="Check your understanding">
          <div className="space-y-5">
            {(body.quiz?.questions ?? []).map((q, qi) => {
              const selected = selectedQuiz[q.id];
              const answered = !!selected;
              const isCorrect = selected === q.correctAnswer;
              return (
                <div
                  key={q.id}
                  className="rounded-xl border bg-white p-5"
                  style={{ borderColor: "#EDE0FB" }}
                >
                  <p className="mb-4 text-[15px] font-semibold leading-relaxed text-neutral-800">
                    <span
                      className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-bold"
                      style={{ background: "#F3E8FF", color: "#3A0CA3" }}
                    >
                      {qi + 1}
                    </span>
                    {q.text}
                  </p>

                  <div className="grid gap-2.5">
                    {q.options.map((opt) => {
                      const optSelected = selected === opt.id;
                      const isAnswer = opt.id === q.correctAnswer;
                      let borderColor = "#E5E7EB";
                      let bgColor = "#FFFFFF";
                      let textColor = "#374151";

                      if (answered) {
                        if (isAnswer) {
                          borderColor = "#22C55E";
                          bgColor = "#F0FDF4";
                          textColor = "#166534";
                        } else if (optSelected) {
                          borderColor = "#EF4444";
                          bgColor = "#FEF2F2";
                          textColor = "#991B1B";
                        }
                      } else if (optSelected) {
                        borderColor = "#3A0CA3";
                        bgColor = "#F3E8FF";
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            !answered &&
                            setSelectedQuiz((prev) => ({
                              ...prev,
                              [q.id]: opt.id,
                            }))
                          }
                          disabled={answered}
                          className="flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition-all"
                          style={{ borderColor, background: bgColor }}
                        >
                          <span
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold"
                            style={{
                              background:
                                answered && isAnswer
                                  ? "#22C55E"
                                  : answered && optSelected
                                    ? "#EF4444"
                                    : "#F3E8FF",
                              color:
                                answered && (isAnswer || optSelected)
                                  ? "#fff"
                                  : "#3A0CA3",
                            }}
                          >
                            {opt.id.toUpperCase()}
                          </span>
                          <span
                            className="flex-1 text-[14px] font-medium"
                            style={{ color: textColor }}
                          >
                            {opt.text}
                          </span>
                          {answered && isAnswer && (
                            <CheckCircle2
                              size={18}
                              className="text-green-500"
                            />
                          )}
                          {answered && optSelected && !isAnswer && (
                            <XCircle size={18} className="text-red-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {answered && (
                    <div
                      className="mt-4 rounded-lg border px-4 py-3"
                      style={{
                        borderColor: isCorrect ? "#86EFAC" : "#FCA5A5",
                        background: isCorrect ? "#F0FDF4" : "#FEF2F2",
                      }}
                    >
                      <p
                        className="mb-1 text-[13px] font-bold"
                        style={{ color: isCorrect ? "#16A34A" : "#DC2626" }}
                      >
                        {isCorrect ? "✓ Correct!" : "✗ Incorrect"}
                      </p>
                      <p className="text-[13.5px] leading-relaxed text-neutral-600">
                        {q.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {/* ── Summary ── */}
      {body.summary && (
        <Section title="Summary">
          <div
            className="rounded-xl p-5"
            style={{ background: "#F0FDF4", border: "1px solid #BBF7D0" }}
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                size={18}
                className="mt-0.5 shrink-0 text-green-600"
              />
              <p className="text-[15px] leading-7 text-neutral-700">
                {body.summary}
              </p>
            </div>
          </div>
        </Section>
      )}

      {/* ── Next steps ── */}
      {body.nextSteps && (
        <div
          className="flex items-center gap-3 rounded-xl p-4"
          style={{ background: "#FEF9C3", border: "1px solid #FDE68A" }}
        >
          <ArrowRight size={16} className="shrink-0 text-amber-600" />
          <p className="text-[14px] font-medium leading-relaxed text-amber-900">
            {body.nextSteps}
          </p>
        </div>
      )}
    </div>
  );
}

function NumberBadge({
  n,
  active,
  size = "sm",
}: {
  n: number;
  active?: boolean;
  size?: "sm" | "md";
}) {
  const dims = size === "md" ? "h-7 w-7 text-[12px]" : "h-5 w-5 text-[10.5px]";
  return (
    <span
      className={`flex ${dims} shrink-0 items-center justify-center rounded-full font-semibold ${
        active ? "bg-neutral-900 text-white" : "bg-neutral-200 text-neutral-600"
      }`}
    >
      {n}
    </span>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
        {label}
      </dt>
      <dd className="mt-1 text-[14px] text-neutral-900">{value}</dd>
    </div>
  );
}

function CourseInfoBar({
  category,
  difficulty,
  modulesCount,
  lessonsCount,
  doneCount,
  startLabel,
  onStart,
}: {
  category?: string;
  difficulty?: string;
  modulesCount: number;
  lessonsCount: number;
  doneCount: number;
  startLabel: string;
  onStart: () => void;
}) {
  const pct = lessonsCount ? Math.round((doneCount / lessonsCount) * 100) : 0;
  const prettyCategory = category
    ? category.charAt(0).toUpperCase() + category.slice(1)
    : undefined;

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="text-[14px] font-medium text-neutral-900">
          {doneCount} of {lessonsCount} lessons done
        </p>
        <span className="text-[12.5px] text-neutral-400">{pct}%</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-neutral-200">
        <div
          className="h-full rounded-full bg-neutral-900 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>

      <dl className="mt-6 space-y-4 border-t border-neutral-200 pt-5">
        {prettyCategory && <MetaRow label="Category" value={prettyCategory} />}
        {difficulty && <MetaRow label="Difficulty" value={difficulty} />}
        <MetaRow
          label="Content"
          value={`${modulesCount} modules · ${lessonsCount} lessons`}
        />
      </dl>

      <button
        type="button"
        onClick={onStart}
        className="mt-6 w-full rounded-md bg-neutral-900 px-4 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-neutral-800"
      >
        {startLabel}
      </button>
    </div>
  );
}

// ── AI Instructor Drawer ──────────────────────────────────────────────────

function AiInstructorDrawer({
  contentId,
  lessonTitle,
  lessonDescription,
}: {
  contentId: string;
  lessonTitle: string;
  lessonDescription?: string;
}) {
  const [messages, setMessages] = useState<
    { role: "user" | "ai"; text: string }[]
  >([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const { accessToken } = useSelector((s: any) => s.tokens);
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const sendMessage = async (text: string) => {
    const q = text.trim();
    if (!q || sending) return;
    setMessages((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setSending(true);

    try {
      const response = await fetch(`${API_URL}/api/ai/chat`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ contentId, message: q }),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let reply = "";

      setMessages((m) => [...m, { role: "ai", text: "" }]);

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        for (const line of chunk.split("\n")) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") break;
            try {
              const parsed = JSON.parse(data);
              if (parsed.token) {
                reply += parsed.token;
                setMessages((m) => {
                  const updated = [...m];
                  updated[updated.length - 1] = { role: "ai", text: reply };
                  return updated;
                });
              }
            } catch {}
          }
        }
      }
    } catch {
      setMessages((m) => [
        ...m,
        { role: "ai", text: "Sorry, I couldn't respond right now." },
      ]);
    } finally {
      setSending(false);
    }
  };

  const PROMPTS = [
    `Explain "${lessonTitle}" in simple terms`,
    `Give me a real-world example for "${lessonTitle}"`,
    `What are common mistakes when learning "${lessonTitle}"?`,
    `Quiz me on "${lessonTitle}"`,
  ];

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-neutral-200 p-4 py-3">
        <div className="flex items-center gap-2.5">
          <div>
            <p className="text-sm font-medium text-neutral-900">AI Tutor</p>
            <p className="text-sm text-neutral-400">
              Ask anything about this lesson
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div>
            <p className="mb-3 text-[12.5px] font-medium text-neutral-400 uppercase tracking-wide">
              Quick prompts
            </p>
            <div className="flex flex-col gap-2">
              {PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => sendMessage(p)}
                  className="rounded-xl border border-neutral-200 px-3.5 py-2.5 text-left text-[13px] leading-snug text-neutral-700 transition-colors hover:bg-neutral-50"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "ai" && (
                  <span
                    className="mr-2 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px]"
                    style={{
                      background: "linear-gradient(135deg, #3A0CA3, #7C3AED)",
                      color: "#fff",
                    }}
                  >
                    AI
                  </span>
                )}
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-[13.5px] leading-relaxed ${m.role === "user" ? "whitespace-pre-wrap" : ""}`}
                  style={
                    m.role === "user"
                      ? { background: "#1E1B4B", color: "#E9D5FF" }
                      : { background: "#F5EEFE", color: "#1F2937" }
                  }
                >
                  {m.role === "user" ? (
                    m.text || (
                      <span className="flex gap-1">
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400 [animation-delay:150ms]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400 [animation-delay:300ms]" />
                      </span>
                    )
                  ) : m.text ? (
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        p: ({ children }) => (
                          <p
                            className="mb-2 last:mb-0 text-[13.5px] leading-relaxed"
                            style={{ color: "#1F2937" }}
                          >
                            {children}
                          </p>
                        ),
                        strong: ({ children }) => (
                          <strong
                            className="font-semibold"
                            style={{ color: "#0e1430" }}
                          >
                            {children}
                          </strong>
                        ),
                        ul: ({ children }) => (
                          <ul className="mb-2 space-y-1 pl-4">{children}</ul>
                        ),
                        ol: ({ children }) => (
                          <ol
                            className="mb-2 list-decimal space-y-1 pl-5 text-[13.5px]"
                            style={{ color: "#1F2937" }}
                          >
                            {children}
                          </ol>
                        ),
                        li: ({ children }) => (
                          <li
                            className="flex items-start gap-1.5 text-[13.5px]"
                            style={{ color: "#1F2937" }}
                          >
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                              style={{ background: "#3A0CA3" }}
                            />
                            <span>{children}</span>
                          </li>
                        ),
                        h2: ({ children }) => (
                          <h2
                            className="mb-1.5 mt-3 text-[14px] font-bold first:mt-0"
                            style={{ color: "#0e1430" }}
                          >
                            {children}
                          </h2>
                        ),
                        h3: ({ children }) => (
                          <h3
                            className="mb-1 mt-2.5 text-[13.5px] font-semibold first:mt-0"
                            style={{ color: "#0e1430" }}
                          >
                            {children}
                          </h3>
                        ),
                        code: ({ children }) => (
                          <code
                            className="rounded bg-purple-100 px-1 py-0.5 text-[12px]"
                            style={{ color: "#3A0CA3" }}
                          >
                            {children}
                          </code>
                        ),
                        pre: ({ children }) => (
                          <pre
                            className="my-2 overflow-x-auto rounded-lg p-3 text-[12px]"
                            style={{ background: "#1E1B4B", color: "#E9D5FF" }}
                          >
                            {children}
                          </pre>
                        ),
                        blockquote: ({ children }) => (
                          <blockquote
                            className="my-2 border-l-2 pl-3 italic"
                            style={{ borderColor: "#3A0CA3", color: "#6B7280" }}
                          >
                            {children}
                          </blockquote>
                        ),
                      }}
                    >
                      {m.text}
                    </ReactMarkdown>
                  ) : (
                    <span className="flex gap-1">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400 [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400 [animation-delay:300ms]" />
                    </span>
                  )}
                </div>
              </div>
            ))}
            {sending && messages[messages.length - 1]?.role !== "ai" && (
              <div className="flex justify-start">
                <span
                  className="mr-2 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px]"
                  style={{
                    background: "linear-gradient(135deg, #3A0CA3, #7C3AED)",
                    color: "#fff",
                  }}
                >
                  AI
                </span>
                <div
                  className="flex gap-1 rounded-xl px-3.5 py-3"
                  style={{ background: "#F5EEFE" }}
                >
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400 [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400 [animation-delay:300ms]" />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-neutral-200 p-3">
        <div className="flex items-end gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input);
              }
            }}
            rows={1}
            maxLength={500}
            placeholder="Ask about this lesson…"
            className="max-h-24 flex-1 resize-none bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-400"
          />
          <button
            type="button"
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || sending}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white transition-opacity disabled:opacity-30"
            style={{ background: "#3A0CA3" }}
          >
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

type Selection = { type: "overview" } | { type: "lesson"; lessonId: string };

export default function AiCoursePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: content, isLoading } = useGetContentQuery(id, { skip: !id });
  const [fetchLesson] = useFetchLessonMutation();

  const [selection, setSelection] = useState<Selection>({ type: "overview" });
  const [openModules, setOpenModules] = useState<Set<string>>(new Set());
  const [bodies, setBodies] = useState<Record<string, AiLessonBody>>({});
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [paywall, setPaywall] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const course = content?.content as AiCourseContent | undefined;

  const flat = useMemo(() => {
    const out: { lesson: AiLesson; module: AiModule; moduleIndex: number }[] =
      [];
    course?.modules?.forEach((m, mi) =>
      m.lessons.forEach((l) =>
        out.push({ lesson: l, module: m, moduleIndex: mi }),
      ),
    );
    return out;
  }, [course]);

  const doneSet = useMemo(() => new Set<string>(course?.done ?? []), [course]);
  const totalLessons = flat.length;
  const doneCount = flat.filter((f) => doneSet.has(f.lesson.id)).length;

  const activeIndex =
    selection.type === "lesson"
      ? flat.findIndex((f) => f.lesson.id === selection.lessonId)
      : -1;
  const active = activeIndex >= 0 ? flat[activeIndex] : null;
  const activeBody = active
    ? (bodies[active.lesson.id] ?? active.lesson.body)
    : undefined;

  const toggleModule = (moduleId: string) =>
    setOpenModules((prev) => {
      const next = new Set(prev);
      next.has(moduleId) ? next.delete(moduleId) : next.add(moduleId);
      return next;
    });

  const openLesson = async (lesson: AiLesson, module: AiModule) => {
    setMobileOpen(false);
    setPaywall(null);
    setOpenModules((prev) => new Set(prev).add(module.id));

    if (lesson.body || bodies[lesson.id]) {
      setSelection({ type: "lesson", lessonId: lesson.id });
      window.scrollTo({ top: 0 });
      return;
    }

    try {
      setLoadingId(lesson.id);
      const result = await fetchLesson({
        contentId: id,
        moduleId: module.id,
        lessonId: lesson.id,
      }).unwrap();
      setBodies((prev) => ({ ...prev, [lesson.id]: result.lesson.body }));
      setSelection({ type: "lesson", lessonId: lesson.id });
      window.scrollTo({ top: 0 });
    } catch (err: any) {
      if (err?.status === 403) {
        setPaywall(err?.data?.message || "Upgrade to access more lessons");
      } else {
        toast.error("Failed to load lesson");
      }
    } finally {
      setLoadingId(null);
    }
  };

  const goOverview = () => {
    setSelection({ type: "overview" });
    setPaywall(null);
    setMobileOpen(false);
    window.scrollTo({ top: 0 });
  };

  const startOrContinue = () => {
    const target = flat.find((f) => !doneSet.has(f.lesson.id)) ?? flat[0];
    if (target) openLesson(target.lesson, target.module);
  };
  const startLabel = doneCount > 0 ? "Continue course" : "Start course";

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <Loader2 size={24} className="animate-spin text-neutral-400" />
      </div>
    );
  }

  if (!content) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <p className="text-neutral-500">Course not found.</p>
      </div>
    );
  }

  const infoBar = (
    <CourseInfoBar
      category={course?.category}
      difficulty={course?.difficulty}
      modulesCount={course?.modulesCount ?? course?.modules?.length ?? 0}
      lessonsCount={totalLessons || course?.lessonsCount || 0}
      doneCount={doneCount}
      startLabel={startLabel}
      onStart={startOrContinue}
    />
  );

  const sidebar = (
    <nav className="flex h-full flex-col overflow-y-auto">
      <button
        type="button"
        onClick={goOverview}
        className={`flex items-center gap-3 border-b border-neutral-200 px-4 py-3.5 text-left text-[14px] font-medium transition-colors hover:bg-neutral-50 ${
          selection.type === "overview"
            ? "bg-neutral-50 text-neutral-900"
            : "text-neutral-700"
        }`}
      >
        <List size={16} className="text-neutral-600" />
        Overview
      </button>

      {course?.modules?.map((mod, mi) => {
        const open = openModules.has(mod.id);
        const hasActive = active?.module.id === mod.id;
        return (
          <div key={mod.id} className="border-b border-neutral-200">
            <button
              type="button"
              onClick={() => toggleModule(mod.id)}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-neutral-50"
            >
              <NumberBadge n={mi + 1} active={hasActive} />
              <span
                className={`flex-1 text-[13.5px] leading-snug ${
                  hasActive
                    ? "font-medium text-neutral-900"
                    : "text-neutral-700"
                }`}
              >
                {mod.title}
              </span>
              {open ? (
                <ChevronDown size={15} className="shrink-0 text-neutral-400" />
              ) : (
                <ChevronRight size={15} className="shrink-0 text-neutral-400" />
              )}
            </button>

            {open && (
              <ul className="pb-2">
                {mod.lessons.map((lesson, li) => {
                  const isActive = active?.lesson.id === lesson.id;
                  const loading = loadingId === lesson.id;
                  const isDone = doneSet.has(lesson.id);
                  return (
                    <li key={lesson.id}>
                      <button
                        type="button"
                        onClick={() => openLesson(lesson, mod)}
                        disabled={loading}
                        className={`flex w-full items-start gap-3 py-2 pl-[52px] pr-4 text-left text-sm leading-snug transition-colors hover:bg-neutral-50 disabled:opacity-60 ${
                          isActive
                            ? "bg-neutral-100 font-semibold text-neutral-900"
                            : "text-neutral-800"
                        }`}
                      >
                        <span className="w-6 shrink-0 text-neutral-600">
                          {mi + 1}.{li + 1}
                        </span>
                        <span className="flex-1">{lesson.title}</span>
                        {loading ? (
                          <Loader2
                            size={12}
                            className="mt-0.5 shrink-0 animate-spin text-neutral-600"
                          />
                        ) : (
                          isDone && (
                            <Check
                              size={13}
                              className="mt-0.5 shrink-0 text-neutral-900"
                            />
                          )
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <header className="fixed inset-x-0 top-0 z-30 flex h-12 items-center gap-3 border-b border-neutral-200 bg-white px-4">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-md p-1.5 text-neutral-600 hover:bg-neutral-100 lg:hidden"
          aria-label="Toggle course menu"
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
        <button
          type="button"
          onClick={() => router.push("/ai")}
          className="flex items-center gap-1.5 text-[13px] text-neutral-500 transition-colors hover:text-neutral-900"
        >
          <ArrowLeft size={14} />
          Study Buddy
        </button>
      </header>

      <aside className="fixed bottom-0 left-0 top-12 z-20 hidden w-80 border-r border-neutral-200 bg-white lg:block">
        {sidebar}
      </aside>

      <aside className="fixed bottom-0 right-0 top-12 z-20 hidden w-120 overflow-y-auto border-l border-neutral-200 bg-white xl:flex xl:flex-col">
        {active ? (
          <AiInstructorDrawer
            contentId={id}
            lessonTitle={active.lesson.title}
            lessonDescription={active.lesson.description}
          />
        ) : (
          <div className="p-5">{infoBar}</div>
        )}
      </aside>

      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 top-12 z-20 bg-black/30 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed bottom-0 left-0 top-12 z-30 w-72 border-r border-neutral-200 bg-white lg:hidden">
            {sidebar}
          </aside>
        </>
      )}

      <main className="pt-12 lg:pl-72 xl:pr-100">
        <div className="mx-auto max-w-5xl px-6 py-12">
          {selection.type === "overview" || !active ? (
            <Overview
              title={content.title}
              description={content.description}
              course={course}
              doneSet={doneSet}
              loadingId={loadingId}
              paywall={paywall}
              startLabel={startLabel}
              doneCount={doneCount}
              totalLessons={totalLessons}
              onStart={startOrContinue}
              onOpen={openLesson}
            />
          ) : (
            <article>
              <p className="text-[13px] text-neutral-400">
                Module {active.moduleIndex + 1} · {active.module.title}
              </p>
              <h1 className="mt-2 text-[28px] font-semibold tracking-tight">
                {active.lesson.title}
              </h1>
              {active.lesson.description && (
                <p className="mt-2 text-[16px] leading-relaxed text-neutral-500">
                  {active.lesson.description}
                </p>
              )}
              {active.lesson.concepts?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {active.lesson.concepts.map((c) => (
                    <span
                      key={c}
                      className="rounded-full border border-neutral-200 px-2.5 py-0.5 text-[12px] text-neutral-600"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              )}

              <div className="my-8 border-t border-neutral-200" />

              {activeBody && <LessonBodyView body={activeBody} />}

              <div className="mt-12 flex items-center justify-between border-t border-neutral-200 pt-6">
                {activeIndex > 0 ? (
                  <button
                    type="button"
                    onClick={() =>
                      openLesson(
                        flat[activeIndex - 1].lesson,
                        flat[activeIndex - 1].module,
                      )
                    }
                    className="flex items-center gap-1.5 text-[14px] text-neutral-600 hover:text-neutral-900"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>
                ) : (
                  <span />
                )}
                {activeIndex < flat.length - 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      openLesson(
                        flat[activeIndex + 1].lesson,
                        flat[activeIndex + 1].module,
                      )
                    }
                    className="flex items-center gap-1.5 rounded-md bg-neutral-900 px-4 py-2 text-[14px] font-medium text-white hover:bg-neutral-800"
                  >
                    Next lesson
                    <ChevronRight size={16} />
                  </button>
                )}
              </div>

              {paywall && <Paywall message={paywall} />}
            </article>
          )}
        </div>
      </main>
    </div>
  );
}

function Paywall({ message }: { message: string }) {
  return (
    <div className="mt-6 flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
      <Lock size={15} className="shrink-0 text-amber-700" />
      <p className="flex-1 text-[14px] text-amber-900">{message}</p>
      <a
        href="/settings/upgrade"
        className="shrink-0 rounded-md bg-neutral-900 px-3 py-1.5 text-[13px] font-medium text-white hover:bg-neutral-800"
      >
        Upgrade
      </a>
    </div>
  );
}

function Overview({
  title,
  description,
  course,
  doneSet,
  loadingId,
  paywall,
  startLabel,
  doneCount,
  totalLessons,
  onStart,
  onOpen,
}: {
  title: string;
  description?: string;
  course?: AiCourseContent;
  doneSet: Set<string>;
  loadingId: string | null;
  paywall: string | null;
  startLabel: string;
  doneCount: number;
  totalLessons: number;
  onStart: () => void;
  onOpen: (lesson: AiLesson, module: AiModule) => void;
}) {
  return (
    <div>
      <h1 className="text-[34px] font-semibold tracking-tight">{title}</h1>
      {description && (
        <p className="mt-3 text-[17px] leading-relaxed text-neutral-500">
          {description}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 xl:hidden">
        <button
          type="button"
          onClick={onStart}
          className="rounded-md bg-neutral-900 px-4 py-2 text-[14px] font-medium text-white hover:bg-neutral-800"
        >
          {startLabel}
        </button>
        {course && (
          <p className="text-[13.5px] text-neutral-500">
            {course.difficulty && <>{course.difficulty} · </>}
            {doneCount} of {totalLessons} lessons done
          </p>
        )}
      </div>

      {paywall && <Paywall message={paywall} />}

      {(course?.about || course?.coversList?.length) && (
        <section className="mt-10 border-t border-neutral-200 pt-8">
          <h2 className="text-[19px] font-semibold">About this course</h2>
          {course?.about && (
            <p className="mt-3 text-[15.5px] leading-7 text-neutral-600">
              {course.about}
            </p>
          )}

          {course?.coversList && course.coversList.length > 0 && (
            <div className="mt-6">
              <h3 className="text-[15px] font-semibold text-neutral-900">
                What this course covers
              </h3>
              <ul className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                {course.coversList.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[14.5px] leading-relaxed text-neutral-600"
                  >
                    <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-neutral-900" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <section className="mt-10 space-y-4 border-t border-neutral-200 pt-8">
        <h2 className="text-[19px] font-semibold">Course content</h2>
        {course?.modules?.map((mod, mi) => {
          const modDone = mod.lessons.filter((l) => doneSet.has(l.id)).length;
          return (
            <div
              key={mod.id}
              className="overflow-hidden rounded-lg border border-neutral-200"
            >
              <div className="flex items-start gap-3 bg-neutral-50 px-5 py-4">
                <NumberBadge n={mi + 1} active size="md" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-[15.5px] font-semibold">{mod.title}</h3>
                  {mod.description && (
                    <p className="mt-1 text-[14px] leading-relaxed text-neutral-500">
                      {mod.description}
                    </p>
                  )}
                </div>
                <span className="shrink-0 rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-[12px] text-neutral-500">
                  {modDone} / {mod.lessons.length}
                </span>
              </div>
              <ul className="divide-y divide-neutral-100">
                {mod.lessons.map((lesson, li) => {
                  const isDone = doneSet.has(lesson.id);
                  return (
                    <li key={lesson.id}>
                      <button
                        type="button"
                        onClick={() => onOpen(lesson, mod)}
                        disabled={loadingId === lesson.id}
                        className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-neutral-50 disabled:opacity-60"
                      >
                        <span className="w-8 shrink-0 text-[12.5px] text-neutral-400">
                          {mi + 1}.{li + 1}
                        </span>
                        <span className="flex-1 text-[14.5px] text-neutral-800">
                          {lesson.title}
                        </span>
                        {loadingId === lesson.id ? (
                          <Loader2
                            size={13}
                            className="animate-spin text-neutral-400"
                          />
                        ) : isDone ? (
                          <Check size={14} className="text-neutral-900" />
                        ) : (
                          lesson.duration && (
                            <span className="text-[12.5px] text-neutral-400">
                              {lesson.duration}
                            </span>
                          )
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </section>
    </div>
  );
}
