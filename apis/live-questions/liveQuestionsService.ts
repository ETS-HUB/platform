// apis/live-questions/liveQuestionsService.ts
import { api } from "@/apis/api";
import type {
  LiveQuestionTutor,
  LiveAnswer,
  CreateLiveQuestionPayload,
  SubmitAnswerPayload,
} from "./types";

export const liveQuestionsService = api.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/live-questions/course/:topicId — active questions (page load)
    getActiveLiveQuestions: builder.query<LiveQuestionTutor[], string>({
      query: (topicId) => `/api/live-questions/course/${topicId}`,
      providesTags: (_r, _e, topicId) => [
        { type: "LiveQuestions" as const, id: topicId },
      ],
    }),

    // POST /api/live-questions — create
    createLiveQuestion: builder.mutation<
      LiveQuestionTutor,
      CreateLiveQuestionPayload
    >({
      query: (body) => ({
        url: "/api/live-questions",
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { topicId }) => [
        { type: "LiveQuestions" as const, id: topicId },
      ],
    }),

    // POST /api/live-questions/:id/close — close question
    closeLiveQuestion: builder.mutation<LiveQuestionTutor, string>({
      query: (id) => ({
        url: `/api/live-questions/${id}/close`,
        method: "POST",
      }),
      invalidatesTags: ["LiveQuestions" as const],
    }),

    // POST /api/live-questions/:id/answer — submit answer (REST fallback)
    submitLiveAnswer: builder.mutation<LiveAnswer, SubmitAnswerPayload>({
      query: ({ questionId, answer }) => ({
        url: `/api/live-questions/${questionId}/answer`,
        method: "POST",
        body: { answer },
      }),
    }),

    // PATCH /api/live-questions/answers/:answerId/grade — grade open-ended
    gradeLiveAnswer: builder.mutation<
      LiveAnswer,
      { answerId: string; isCorrect: boolean; xpAwarded?: number }
    >({
      query: ({ answerId, ...body }) => ({
        url: `/api/live-questions/answers/${answerId}/grade`,
        method: "PATCH",
        body,
      }),
    }),
  }),
});

export const {
  useGetActiveLiveQuestionsQuery,
  useCreateLiveQuestionMutation,
  useCloseLiveQuestionMutation,
  useSubmitLiveAnswerMutation,
  useGradeLiveAnswerMutation,
} = liveQuestionsService;
