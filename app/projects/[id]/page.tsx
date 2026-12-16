"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Flag,
  Loader2,
  PlayCircle,
  ThumbsDown,
  ThumbsUp,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import RoadmapNav from "@/app/roadmap/[slug]/components/RoadmapNav";
import HomeFooter from "@/app/(marketing)/components/HomeFooter";
import {
  useGetProjectQuery,
  useGetSubmissionsQuery,
  useStartProjectMutation,
  useSubmitProjectMutation,
  useVoteSubmissionMutation,
} from "@/apis/roadmap/projectService";
import type { ProjectDifficulty, VoteType } from "@/apis/roadmap/projectTypes";
import type { RootState } from "@/store";
import AuthRequiredModal from "@/components/AuthRequiredModal";

const DIFFICULTY_STYLE: Record<
  ProjectDifficulty,
  { bg: string; color: string }
> = {
  BEGINNER: { bg: "#DCFCE7", color: "#166534" },
  INTERMEDIATE: { bg: "#FEF9C3", color: "#854D0E" },
  ADVANCED: { bg: "#FEE2E2", color: "#991B1B" },
};

// ── Markdown renderer (same as ProjectsView) ──────────────────────────────

const mdComponents: Components = {
  h2: ({ children }) => (
    <h2
      className="mb-3 mt-6 text-[17px] font-bold first:mt-0"
      style={{ color: "#0e1430" }}
    >
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3
      className="mb-2 mt-4 text-[15px] font-bold"
      style={{ color: "#0e1430" }}
    >
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p
      className="mb-3 text-[14px] leading-relaxed"
      style={{ color: "#374151" }}
    >
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul
      className="mb-3 list-disc space-y-1.5 pl-5 text-[14px]"
      style={{ color: "#374151" }}
    >
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol
      className="mb-3 list-decimal space-y-1.5 pl-5 text-[14px]"
      style={{ color: "#374151" }}
    >
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold" style={{ color: "#0e1430" }}>
      {children}
    </strong>
  ),
  code: ({ children }) => (
    <code
      className="rounded bg-[#F3E8FF] px-1.5 py-0.5 text-[12.5px]"
      style={{ color: "#3A0CA3" }}
    >
      {children}
    </code>
  ),
};

function StepConnector() {
  return (
    <span
      aria-hidden
      className="h-px min-w-6 flex-1"
      style={{ background: "#D1D5DB" }}
    />
  );
}

function Milestone({ label }: { label: string }) {
  return (
    <span
      className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px]"
      style={{ color: "#6B7280" }}
    >
      <Flag size={14} />
      {label}
    </span>
  );
}

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const { accessToken } = useSelector((s: RootState) => s.tokens);
  const isAuthenticated = !!accessToken;

  const { data: project, isLoading } = useGetProjectQuery(projectId);
  const { data: submissionsData } = useGetSubmissionsQuery({ id: projectId });
  const [startProject, { isLoading: starting }] = useStartProjectMutation();
  const [submitProject, { isLoading: submitting }] = useSubmitProjectMutation();
  const [voteSubmission] = useVoteSubmissionMutation();

  const [solutionUrl, setSolutionUrl] = useState("");
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [startModal, setStartModal] = useState<"loading" | "steps" | null>(
    null,
  );
  const [activeTab, setActiveTab] = useState<"details" | "solutions">(
    "details",
  );
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authAction, setAuthAction] = useState("start this project");

  const handleStart = async () => {
    if (!isAuthenticated) {
      setAuthAction("start this project");
      setShowAuthModal(true);
      return;
    }
    setStartModal("loading");
    try {
      await startProject(projectId).unwrap();
      setStartModal("steps");
    } catch {
      setStartModal(null);
      toast.error("Failed to start project");
    }
  };

  const handleSubmit = async () => {
    if (!solutionUrl.trim()) return toast.error("Please enter a solution URL");
    try {
      await submitProject({
        id: projectId,
        solutionUrl: solutionUrl.trim(),
      }).unwrap();
      toast.success("Solution submitted!");
      setShowSubmitForm(false);
      setSolutionUrl("");
    } catch {
      toast.error("Failed to submit solution");
    }
  };

  const handleVote = async (userProjectId: string, voteType: VoteType) => {
    if (!isAuthenticated) {
      setAuthAction("vote on submissions");
      setShowAuthModal(true);
      return;
    }
    try {
      await voteSubmission({ userProjectId, voteType }).unwrap();
    } catch {
      toast.error("Failed to vote");
    }
  };

  if (isLoading || !project) {
    return (
      <div className="min-h-screen bg-[#FAFAFA]">
        <section className="relative overflow-hidden bg-[#151c31]/95">
          <RoadmapNav />
          <div className="h-32" />
        </section>
        <div className="flex justify-center py-24">
          <Loader2
            size={24}
            className="animate-spin"
            style={{ color: "#3A0CA3" }}
          />
        </div>
      </div>
    );
  }

  const diff = DIFFICULTY_STYLE[project.difficulty];
  const up = project.userProject;
  const submissions = submissionsData?.data ?? [];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#151c31]/95 font-family-outfit">
        <RoadmapNav />
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-20 blur-3xl"
          style={{ background: "#A78BFA" }}
        />
        <div className="relative mx-auto max-w-4xl px-6 pt-28 pb-14 sm:pt-32 sm:pb-20">
          <button
            type="button"
            onClick={() => router.push("/projects")}
            className="mb-6 flex items-center gap-1.5 text-[13px] font-medium transition-colors hover:text-white"
            style={{ color: "rgba(255,255,255,0.6)" }}
          >
            <ArrowLeft size={14} />
            All projects
          </button>

          <div className="flex flex-wrap gap-2 mb-3">
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              style={{ background: diff.bg, color: diff.color }}
            >
              {project.difficulty}
            </span>
            <span
              className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
              style={{
                borderColor: "rgba(255,255,255,0.3)",
                color: "rgba(255,255,255,0.75)",
              }}
            >
              {project.projectType}
            </span>
            <span
              className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
              style={{
                borderColor: "rgba(255,255,255,0.3)",
                color: "rgba(255,255,255,0.65)",
              }}
            >
              {project.roadmap.title}
            </span>
          </div>

          <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-white sm:text-[38px]">
            {project.title}
          </h1>
          <p
            className="mt-3 max-w-2xl text-[15px] leading-relaxed sm:text-[17px]"
            style={{ color: "rgba(255,255,255,0.75)" }}
          >
            {project.description}
          </p>
        </div>
      </section>

      {/* Content */}
      <div className="bg-[#FAFAFA]">
        <div className="mx-auto max-w-4xl px-6 py-8">
          {/* Progress card */}
          <div
            className="overflow-hidden rounded-xl border bg-white"
            style={{ borderColor: "#E5E7EB" }}
          >
            <p
              className="border-b px-4 py-3 text-[13.5px]"
              style={{
                borderColor: "#EEF0F4",
                background: "#FAFAFC",
                color: "#374151",
              }}
            >
              Start building, submit your solution and get feedback from the
              community.
            </p>

            <div className="flex items-center gap-3 overflow-x-auto px-4 py-3.5">
              {!up ? (
                <button
                  type="button"
                  onClick={handleStart}
                  disabled={startModal !== null || starting}
                  className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-[13px] font-medium text-white disabled:opacity-50"
                  style={{ background: "#3A0CA3" }}
                >
                  <PlayCircle size={14} /> Start Working
                </button>
              ) : (
                <span
                  className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] font-medium"
                  style={{ color: "#16A34A" }}
                >
                  <CheckCircle2 size={16} /> Started
                </span>
              )}

              <StepConnector />

              {!up ? (
                <span
                  className="flex shrink-0 items-center gap-2 whitespace-nowrap text-[13px]"
                  style={{ color: "#6B7280" }}
                >
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold text-white"
                    style={{ background: "#B6BCC6" }}
                  >
                    2
                  </span>
                  Submit Solution
                </span>
              ) : up.status === "STARTED" ? (
                <button
                  type="button"
                  onClick={() => setShowSubmitForm((v) => !v)}
                  className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-[13px] font-medium text-white"
                  style={{ background: "#3A0CA3" }}
                >
                  Submit Solution
                </button>
              ) : (
                <span
                  className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] font-medium"
                  style={{ color: "#16A34A" }}
                >
                  <CheckCircle2 size={16} /> Submitted
                  {up.solutionUrl && (
                    <a
                      href={up.solutionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-1.5 flex items-center gap-1 text-[12px] hover:underline"
                      style={{ color: "#3A0CA3" }}
                    >
                      <ExternalLink size={12} /> View
                    </a>
                  )}
                </span>
              )}

              <StepConnector />
              <Milestone label="5 upvotes" />
              <StepConnector />
              <Milestone label="10 upvotes" />
            </div>

            {showSubmitForm && (
              <div
                className="border-t p-4"
                style={{ borderColor: "#EEF0F4", background: "#FAFAFC" }}
              >
                <label
                  className="mb-1.5 block text-[13px] font-medium"
                  style={{ color: "#374151" }}
                >
                  Solution URL (GitHub repo or live demo)
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={solutionUrl}
                    onChange={(e) => setSolutionUrl(e.target.value)}
                    placeholder="https://github.com/you/your-project"
                    className="flex-1 rounded-lg border bg-white px-3 py-2 text-[13.5px] outline-none focus:border-[#3A0CA3]"
                    style={{ borderColor: "#E5E7EB" }}
                  />
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="rounded-lg px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-50"
                    style={{ background: "#3A0CA3" }}
                  >
                    {submitting ? "Submitting..." : "Submit"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Tabs */}
          <div
            className="mt-6 flex gap-1 border-b"
            style={{ borderColor: "#EDE0FB" }}
          >
            {(["details", "solutions"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className="relative px-4 py-2.5 text-[13.5px] font-medium capitalize transition-colors"
                style={{ color: activeTab === tab ? "#0e1430" : "#6B7280" }}
              >
                {tab === "details" ? (
                  "Project Details"
                ) : (
                  <span className="flex items-center gap-1.5">
                    Community Solutions
                    {submissions.length > 0 && (
                      <span
                        className="rounded-full px-1.5 text-[11px]"
                        style={{ background: "#F3E8FF", color: "#3A0CA3" }}
                      >
                        {submissions.length}
                      </span>
                    )}
                  </span>
                )}
                {activeTab === tab && (
                  <span
                    className="absolute inset-x-2 bottom-0 h-0.5 rounded-full"
                    style={{ background: "#3A0CA3" }}
                  />
                )}
              </button>
            ))}
          </div>

          <div className="mt-6">
            {activeTab === "details" ? (
              /* ── Requirements (markdown) ── */
              <div
                className="rounded-2xl border bg-white p-6"
                style={{ borderColor: "#EDE0FB" }}
              >
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={mdComponents}
                >
                  {project.requirements}
                </ReactMarkdown>
              </div>
            ) : (
              /* ── Community Solutions ── */
              <div className="space-y-4">
                {submissions.length === 0 ? (
                  <div className="py-20 text-center">
                    <Users
                      size={32}
                      className="mx-auto mb-3"
                      style={{ color: "#C4B5FD" }}
                    />
                    <p className="text-[14px]" style={{ color: "#6B7280" }}>
                      No submissions yet. Be the first!
                    </p>
                  </div>
                ) : (
                  submissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="rounded-2xl border bg-white p-5"
                      style={{ borderColor: "#EDE0FB" }}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          {sub.submitter.avatar ? (
                            <img
                              src={sub.submitter.avatar}
                              alt=""
                              className="h-9 w-9 rounded-full object-cover shrink-0"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <span
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-bold"
                              style={{
                                background: "#F3E8FF",
                                color: "#3A0CA3",
                              }}
                            >
                              {sub.submitter.firstName[0]}
                              {sub.submitter.lastName[0]}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p
                              className="text-[14px] font-semibold"
                              style={{ color: "#0e1430" }}
                            >
                              {sub.submitter.firstName} {sub.submitter.lastName}
                            </p>
                            <p
                              className="text-[12px]"
                              style={{ color: "#9CA3AF" }}
                            >
                              {sub.submittedAt
                                ? new Date(sub.submittedAt).toLocaleDateString()
                                : "—"}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {sub.solutionUrl && (
                            <a
                              href={sub.solutionUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors hover:bg-[#FAF7FF]"
                              style={{
                                borderColor: "#EDE0FB",
                                color: "#3A0CA3",
                              }}
                            >
                              <ExternalLink size={11} /> View
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => handleVote(sub.id, "UPVOTE")}
                            className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12px] font-medium transition-colors hover:bg-[#F0FDF4]"
                            style={{
                              color:
                                sub.myVote?.voteType === "UPVOTE"
                                  ? "#16A34A"
                                  : "#6B7280",
                            }}
                          >
                            <ThumbsUp size={13} /> {sub.upvotes}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleVote(sub.id, "DOWNVOTE")}
                            className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12px] font-medium transition-colors hover:bg-[#FFF1F2]"
                            style={{
                              color:
                                sub.myVote?.voteType === "DOWNVOTE"
                                  ? "#DC2626"
                                  : "#6B7280",
                            }}
                          >
                            <ThumbsDown size={13} /> {sub.downvotes}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <HomeFooter />

      {/* Start modal */}
      {startModal !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => startModal === "steps" && setStartModal(null)}
          />
          <div
            className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border bg-white shadow-2xl"
            style={{ borderColor: "#EDE0FB" }}
          >
            {startModal === "steps" && (
              <button
                type="button"
                onClick={() => setStartModal(null)}
                aria-label="Close"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-[16px] font-semibold transition-colors hover:bg-[#F3E8FF]"
                style={{ color: "#6B7280" }}
              >
                ✕
              </button>
            )}
            {startModal === "loading" ? (
              <div className="flex flex-col items-center px-8 py-14 text-center">
                <div
                  className="mb-5 h-14 w-14 animate-spin rounded-full border-4 border-solid"
                  style={{
                    borderColor: "#3A0CA3 transparent transparent transparent",
                  }}
                />
                <p
                  className="text-[16px] font-bold"
                  style={{ color: "#0e1430" }}
                >
                  Starting project...
                </p>
                <p className="mt-1.5 text-[13px]" style={{ color: "#9CA3AF" }}>
                  Setting things up for you
                </p>
              </div>
            ) : (
              <div className="p-7">
                <div className="mb-6 flex items-center gap-3">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl"
                    style={{ background: "#F3E8FF" }}
                  >
                    🚀
                  </span>
                  <div>
                    <h3
                      className="text-[18px] font-extrabold"
                      style={{ color: "#0e1430" }}
                    >
                      Project started!
                    </h3>
                    <p className="text-[13px]" style={{ color: "#6B7280" }}>
                      Follow these steps to complete
                    </p>
                  </div>
                </div>
                <ol className="space-y-3">
                  {project.submissionSteps.map((step, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold"
                        style={{ background: "#F3E8FF", color: "#3A0CA3" }}
                      >
                        {i + 1}
                      </span>
                      <span
                        className="text-[13.5px] leading-relaxed"
                        style={{ color: "#374151" }}
                      >
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
                <button
                  type="button"
                  onClick={() => setStartModal(null)}
                  className="mt-6 w-full rounded-full py-3 text-[13.5px] font-semibold text-white transition-transform hover:-translate-y-0.5"
                  style={{
                    background: "linear-gradient(135deg, #3A0CA3, #7C3AED)",
                  }}
                >
                  Got it, let&apos;s go! 🎯
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Auth modal */}
      <AuthRequiredModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        action={authAction}
      />
    </>
  );
}
