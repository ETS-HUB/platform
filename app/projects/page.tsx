"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  PlayCircle,
  Loader2,
  FolderKanban,
  Search,
} from "lucide-react";
import { useSelector } from "react-redux";
import RoadmapNav from "@/app/roadmap/[slug]/components/RoadmapNav";
import HomeFooter from "@/app/(marketing)/components/HomeFooter";
import { useGetProjectsQuery } from "@/apis/roadmap/projectService";
import type {
  ProjectDifficulty,
  ProjectListItem,
} from "@/apis/roadmap/projectTypes";
import type { RootState } from "@/store";

const DIFFICULTY_STYLE: Record<
  ProjectDifficulty,
  { bg: string; color: string }
> = {
  BEGINNER: { bg: "#DCFCE7", color: "#166534" },
  INTERMEDIATE: { bg: "#FEF9C3", color: "#854D0E" },
  ADVANCED: { bg: "#FEE2E2", color: "#991B1B" },
};

const PROJECT_TYPES = [
  "All",
  "FRONTEND",
  "BACKEND",
  "API",
  "FULLSTACK",
  "DEVOPS",
  "OTHER",
];
const DIFFICULTIES = ["", "BEGINNER", "INTERMEDIATE", "ADVANCED"];

export default function ProjectsPage() {
  const router = useRouter();
  const { accessToken } = useSelector((s: RootState) => s.tokens);
  const isAuthenticated = !!accessToken;

  const [difficulty, setDifficulty] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [search, setSearch] = useState("");

  const { data, isLoading } = useGetProjectsQuery({
    ...(difficulty ? { difficulty } : {}),
  });

  const projects = (data?.data ?? []).filter((p) => {
    const matchType = typeFilter === "All" || p.projectType === typeFilter;
    const matchSearch =
      !search.trim() ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="min-h-screen bg-[#FAFAFA] font-family-outfit">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#151c31]/95">
        <RoadmapNav />
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-20 blur-3xl"
          style={{ background: "#A78BFA" }}
        />
        <div className="relative mx-auto max-w-5xl px-6 pt-28 pb-14 sm:pt-32 sm:pb-16">
          <div className="mb-5 flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold"
              style={{
                background: "rgba(255,255,255,0.14)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.25)",
              }}
            >
              <FolderKanban size={12} />
              Projects
            </span>
          </div>
          <h1 className="text-[32px] font-extrabold leading-tight tracking-tight text-white sm:text-[44px]">
            Build real projects
          </h1>
          <p
            className="mt-3 max-w-2xl text-[15px] leading-relaxed sm:text-[17px]"
            style={{ color: "rgba(255,255,255,0.75)" }}
          >
            Practice your skills with hands-on projects, submit solutions and
            get community feedback.
          </p>
        </div>
      </section>

      {/* Filters */}
      <div
        className="sticky top-0 z-10 border-b bg-white"
        style={{ borderColor: "#EDE0FB" }}
      >
        <div className="mx-auto max-w-5xl px-6 py-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          {/* Search */}
          <div
            className="flex items-center gap-2 rounded-full border bg-white px-4 py-2 w-full sm:w-72"
            style={{ borderColor: "#EDE0FB" }}
          >
            <Search size={14} style={{ color: "#9CA3AF" }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects…"
              className="w-full bg-transparent text-[13.5px] outline-none placeholder:text-[#9CA3AF]"
            />
          </div>

          {/* Type filter */}
          <div className="flex flex-wrap gap-1.5">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficulty(d)}
                className="rounded-full border px-3.5 py-1 text-[12px] font-medium transition-colors"
                style={{
                  borderColor: difficulty === d ? "#3A0CA3" : "#EDE0FB",
                  background: difficulty === d ? "#F3E8FF" : "#FFFFFF",
                  color: difficulty === d ? "#3A0CA3" : "#6B7280",
                }}
              >
                {d || "All levels"}
              </button>
            ))}
          </div>
        </div>

        {/* Type filter row */}
        <div className="mx-auto max-w-5xl px-6 pb-3 flex gap-1.5 overflow-x-auto">
          {PROJECT_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className="shrink-0 rounded-full border px-3.5 py-1 text-[12px] font-medium transition-colors"
              style={{
                borderColor: typeFilter === t ? "#3A0CA3" : "#EDE0FB",
                background: typeFilter === t ? "#F3E8FF" : "#FFFFFF",
                color: typeFilter === t ? "#3A0CA3" : "#6B7280",
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="mx-auto max-w-5xl px-6 py-10">
        {isLoading ? (
          <div className="flex justify-center py-24">
            <Loader2
              size={24}
              className="animate-spin"
              style={{ color: "#3A0CA3" }}
            />
          </div>
        ) : projects.length === 0 ? (
          <div className="py-24 text-center">
            <FolderKanban
              size={36}
              className="mx-auto mb-3"
              style={{ color: "#C4B5FD" }}
            />
            <p className="text-[15px] font-medium" style={{ color: "#6B7280" }}>
              No projects found
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                onClick={() => router.push(`/projects/${p.id}`)}
              />
            ))}
          </div>
        )}
      </div>

      <HomeFooter />
    </div>
  );
}

function ProjectCard({
  project,
  onClick,
}: {
  project: ProjectListItem;
  onClick: () => void;
}) {
  const diff = DIFFICULTY_STYLE[project.difficulty];
  const up = project.userProject;
  const statusIcon =
    up?.status === "SUBMITTED" ? (
      <CheckCircle2 size={13} style={{ color: "#16A34A" }} />
    ) : up?.status === "STARTED" ? (
      <PlayCircle size={13} style={{ color: "#D97706" }} />
    ) : null;

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col rounded-2xl border bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#3A0CA3]/10"
      style={{ borderColor: "#EDE0FB" }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
          style={{ background: diff.bg, color: diff.color }}
        >
          {project.difficulty}
        </span>
        <span
          className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
          style={{ borderColor: "#EDE0FB", color: "#6B7280" }}
        >
          {project.projectType}
        </span>
        {statusIcon && (
          <span
            className="flex items-center gap-1 text-[11px]"
            style={{ color: "#6B7280" }}
          >
            {statusIcon}
            {up?.status === "SUBMITTED" ? "Submitted" : "In Progress"}
          </span>
        )}
      </div>

      <h3
        className="mt-3 text-[16px] font-bold leading-snug"
        style={{ color: "#0e1430" }}
      >
        {project.title}
      </h3>
      <p
        className="mt-1.5 flex-1 text-[13.5px] leading-relaxed line-clamp-2"
        style={{ color: "#6B7280" }}
      >
        {project.description}
      </p>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-[12px]" style={{ color: "#9CA3AF" }}>
          {project.roadmap.title}
        </span>
        <span
          className="text-[12px] font-semibold"
          style={{ color: "#3A0CA3" }}
        >
          View →
        </span>
      </div>
    </button>
  );
}
