"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Map, Search, Loader2, ArrowRight, Sparkles } from "lucide-react";
import RoadmapNav from "@/app/roadmap/[slug]/components/RoadmapNav";
import HomeFooter from "@/app/(marketing)/components/HomeFooter";
import { useGetRoadmapsQuery } from "@/apis/roadmap/roadmapService";
import type { RoadmapSummary } from "@/apis/roadmap/types";

const TYPE_OPTIONS = ["All", "role", "skill", "tool"] as const;

const TYPE_LABEL: Record<string, string> = {
  All: "All",
  role: "Role",
  skill: "Skill",
  tool: "Tool",
};

const TYPE_COLOR: Record<string, { bg: string; color: string }> = {
  role: { bg: "#EDE0FB", color: "#3A0CA3" },
  skill: { bg: "#DBEAFE", color: "#1D4ED8" },
  tool: { bg: "#D1FAE5", color: "#065F46" },
};

export default function RoadmapsPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All");

  const { data: roadmaps = [], isLoading } = useGetRoadmapsQuery();

  const filtered = roadmaps.filter((r) => {
    const matchType = typeFilter === "All" || r.type === typeFilter;
    const matchSearch =
      !search.trim() ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.description.toLowerCase().includes(search.toLowerCase());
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
        <div
          className="pointer-events-none absolute -bottom-32 -left-16 h-72 w-72 rounded-full opacity-15 blur-3xl"
          style={{ background: "#2B78E4" }}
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
              <Map size={12} />
              Roadmaps
            </span>
          </div>
          <h1 className="text-[32px] font-extrabold leading-tight tracking-tight text-white sm:text-[44px]">
            Developer Roadmaps
          </h1>
          <p
            className="mt-3 max-w-2xl text-[15px] leading-relaxed sm:text-[17px]"
            style={{ color: "rgba(255,255,255,0.75)" }}
          >
            Step-by-step guides to becoming a modern developer.
            Community-driven, always up to date.
          </p>

          {/* Search in hero */}
          <div
            className="mt-8 flex items-center gap-3 rounded-2xl border bg-white/10 px-5 py-3.5 backdrop-blur-sm max-w-md"
            style={{ borderColor: "rgba(255,255,255,0.2)" }}
          >
            <Search size={18} style={{ color: "rgba(255,255,255,0.6)" }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roadmaps…"
              className="w-full bg-transparent text-[14.5px] text-white outline-none placeholder:text-white/40"
            />
          </div>
        </div>
      </section>

      {/* Type filter */}
      <div
        className="sticky top-0 z-10 border-b bg-white"
        style={{ borderColor: "#EDE0FB" }}
      >
        <div className="mx-auto max-w-5xl px-6 py-3 flex gap-2 overflow-x-auto">
          {TYPE_OPTIONS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className="shrink-0 rounded-full border px-4 py-1.5 text-[12.5px] font-medium transition-colors"
              style={{
                borderColor: typeFilter === t ? "#3A0CA3" : "#EDE0FB",
                background: typeFilter === t ? "#F3E8FF" : "#FFFFFF",
                color: typeFilter === t ? "#3A0CA3" : "#6B7280",
              }}
            >
              {TYPE_LABEL[t] || t}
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
        ) : filtered.length === 0 ? (
          <div className="py-24 text-center">
            <Map
              size={36}
              className="mx-auto mb-3"
              style={{ color: "#C4B5FD" }}
            />
            <p className="text-[15px] font-medium" style={{ color: "#6B7280" }}>
              No roadmaps found
            </p>
          </div>
        ) : (
          <>
            {/* Count */}
            <p className="mb-6 text-[13.5px]" style={{ color: "#9CA3AF" }}>
              {filtered.length} roadmap{filtered.length !== 1 ? "s" : ""}
            </p>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((r) => (
                <RoadmapCard
                  key={r.slug}
                  roadmap={r}
                  onClick={() => router.push(`/roadmap/${r.slug}`)}
                />
              ))}
            </div>
          </>
        )}

        {/* Generate CTA */}
        {!isLoading && (
          <div
            className="mt-14 flex flex-col items-center justify-between gap-5 rounded-3xl border p-8 sm:flex-row"
            style={{
              borderColor: "#EDE0FB",
              background: "linear-gradient(135deg, #FAF7FF, #F5F0FF)",
            }}
          >
            <div>
              <h3
                className="text-[18px] font-extrabold"
                style={{ color: "#0e1430" }}
              >
                Can&apos;t find your path?
              </h3>
              <p className="mt-1 text-[14px]" style={{ color: "#6B7280" }}>
                Generate a personalized roadmap with AI for any topic, role, or
                skill.
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push("/ai")}
              className="flex shrink-0 items-center gap-2 rounded-full px-6 py-3 text-[13.5px] font-semibold text-white transition-transform hover:-translate-y-0.5"
              style={{
                background: "linear-gradient(135deg, #3A0CA3, #7C3AED)",
              }}
            >
              <Sparkles size={15} />
              Generate with AI
            </button>
          </div>
        )}
      </div>

      <HomeFooter />
    </div>
  );
}

function RoadmapCard({
  roadmap,
  onClick,
}: {
  roadmap: RoadmapSummary;
  onClick: () => void;
}) {
  const typeStyle = TYPE_COLOR[roadmap.type] ?? {
    bg: "#F3F4F6",
    color: "#6B7280",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col rounded-2xl border bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#3A0CA3]/10"
      style={{ borderColor: "#EDE0FB" }}
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize"
          style={{ background: typeStyle.bg, color: typeStyle.color }}
        >
          {roadmap.type}
        </span>
      </div>

      <h3
        className="mt-3 text-[16px] font-bold leading-snug"
        style={{ color: "#0e1430" }}
      >
        {roadmap.title}
      </h3>

      <p
        className="mt-1.5 flex-1 text-[13.5px] leading-relaxed line-clamp-2"
        style={{ color: "#6B7280" }}
      >
        {roadmap.seo?.description || roadmap.description}
      </p>

      <div
        className="mt-4 flex items-center gap-1 text-[12.5px] font-semibold transition-colors group-hover:text-[#3A0CA3]"
        style={{ color: "#9CA3AF" }}
      >
        View roadmap
        <ArrowRight size={13} />
      </div>
    </button>
  );
}
