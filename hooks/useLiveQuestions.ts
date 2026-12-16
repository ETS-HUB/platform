// hooks/useLiveQuestions.ts
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import { io, type Socket } from "socket.io-client";
import type { RootState } from "@/store";
import type {
  LiveQuestionPublic,
  LiveLeaderboard,
  AnswerResult,
  LiveQuestionError,
  LiveAnswer,
} from "@/apis/live-questions/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

interface UseLiveQuestionsOptions {
  topicId: string | null;
  /** Enable for students — they get question popups and answer events */
  asStudent?: boolean;
}

export function useLiveQuestions({
  topicId,
  asStudent = false,
}: UseLiveQuestionsOptions) {
  const { accessToken } = useSelector((state: RootState) => state.tokens);
  const socketRef = useRef<Socket | null>(null);

  const [connected, setConnected] = useState(false);
  const [activeQuestions, setActiveQuestions] = useState<LiveQuestionPublic[]>(
    [],
  );
  const [answerCounts, setAnswerCounts] = useState<Record<string, number>>({});
  const [leaderboards, setLeaderboards] = useState<
    Record<string, LiveLeaderboard>
  >({});
  /** Result for the current student's last answered question */
  const [lastResult, setLastResult] = useState<AnswerResult | null>(null);
  const [error, setError] = useState<LiveQuestionError | null>(null);
  /** My answers, keyed by questionId */
  const [myAnswers, setMyAnswers] = useState<Record<string, LiveAnswer>>({});

  useEffect(() => {
    if (!accessToken || !topicId) return;

    const socket = io(`${API_URL}/live-questions`, {
      auth: { token: accessToken },
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("live_question:join", { topicId });
    });
    socket.on("disconnect", () => setConnected(false));

    socket.on(
      "live_question:joined",
      ({ topicId: joined }: { topicId: string }) => {
        // Room joined — server confirmed
      },
    );

    // New question broadcast (correctOptionId stripped server-side)
    socket.on(
      "live_question:new",
      ({ question }: { question: LiveQuestionPublic }) => {
        setActiveQuestions((prev) =>
          prev.some((q) => q.id === question.id) ? prev : [...prev, question],
        );
      },
    );

    // Question closed
    socket.on(
      "live_question:closed",
      ({
        questionId,
        leaderboard,
      }: {
        questionId: string;
        leaderboard: LiveLeaderboard;
      }) => {
        setActiveQuestions((prev) => prev.filter((q) => q.id !== questionId));
        if (leaderboard) {
          setLeaderboards((prev) => ({
            ...prev,
            [questionId]: leaderboard,
          }));
        }
      },
    );

    // Live answer count
    socket.on(
      "live_question:answer_count",
      ({ questionId, count }: { questionId: string; count: number }) => {
        setAnswerCounts((prev) => ({ ...prev, [questionId]: count }));
      },
    );

    // Live leaderboard updates
    socket.on(
      "live_question:leaderboard",
      ({
        questionId,
        leaderboard,
      }: {
        questionId: string;
        leaderboard: LiveLeaderboard;
      }) => {
        setLeaderboards((prev) => ({ ...prev, [questionId]: leaderboard }));
      },
    );

    // Result for THIS student's answer
    socket.on("live_question:answer_result", (result: AnswerResult) => {
      setLastResult(result);
    });

    // Error
    socket.on("live_question:error", (err: LiveQuestionError) => {
      setError(err);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [accessToken, topicId]);

  // Student: submit an answer via socket
  const submitAnswer = useCallback((questionId: string, answer: string) => {
    if (!socketRef.current) return;
    socketRef.current.emit("live_question:answer", { questionId, answer });
    // Track locally that I've answered
    setMyAnswers((prev) => ({
      ...prev,
      [questionId]: {
        id: `local-${questionId}`,
        questionId,
        userId: "me",
        answer,
        isCorrect: null,
        xpAwarded: 0,
        gradedAt: null,
        createdAt: new Date().toISOString(),
      },
    }));
  }, []);

  const clearResult = useCallback(() => setLastResult(null), []);
  const clearError = useCallback(() => setError(null), []);

  return {
    connected,
    activeQuestions,
    answerCounts,
    leaderboards,
    lastResult,
    error,
    myAnswers,
    submitAnswer,
    clearResult,
    clearError,
  };
}
