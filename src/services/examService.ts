import axiosInstance from '../lib/axios';
import type { StudentExam, Question, StudentAnswer } from '../stores/exam';

export interface ExamsResponse {
  success: boolean;
  data: {
    upcoming: StudentExam[];
    ongoing: StudentExam[];
    past: StudentExam[];
    completed: StudentExam[];
  };
  message: string;
}

export interface QuestionsResponse {
  success: boolean;
  data: {
    exam: {
      id: number;
      title: string;
      description: string;
      instructions?: string;
      duration?: number | null;
      total_points: number;
      passing_score: number;
      shuffle_questions: boolean;
      shuffle_options: boolean;
      allow_navigation: boolean;
      questions_per_page?: number;
      subject: {
        id: number;
        name: string;
      };
    };
    questions: Question[];
    attempt_info: {
      attempt_count: number;
      max_attempts: number;
      can_attempt: boolean;
    };
  };
  message: string;
}

export interface SubmitExamRequest {
  answers: StudentAnswer[];
  time_spent_seconds?: number;
}

export interface SubmitExamResponse {
  success: boolean;
  data: {
    attempt_id: number;
    score: number;
    percentage: number;
    passed: boolean;
    summary: any;
    answers: any[];
  };
  message: string;
}

export interface ExamResultsResponse {
  success: boolean;
  data: {
    attempt_id: number;
    score: number;
    percentage: number;
    passed: boolean;
    summary: any;
    answers: any[];
    exam: {
      id: number;
      title: string;
      description: string;
      total_points: number;
      passing_score: number;
    };
  };
  message: string;
}

export const examService = {
  async getExams(status?: string): Promise<StudentExam[]> {
    const response = await axiosInstance.get<ExamsResponse>('/api/students/exams');

    // Add status to each exam based on category
    const upcomingExams = response.data.data.upcoming.map(exam => ({
      ...exam,
      status: 'assigned' as const
    }));

    const ongoingExams = response.data.data.ongoing.map(exam => ({
      ...exam,
      status: 'in_progress' as const
    }));

    const pastExams = response.data.data.past.map(exam => ({
      ...exam,
      status: 'expired' as const
    }));

    const completedExams = response.data.data.completed.map(exam => ({
      ...exam,
      status: 'completed' as const
    }));

    // Get IDs of completed exams to filter duplicates
    const completedIds = new Set(completedExams.map(exam => exam.id));

    // Filter out completed exams from other categories to avoid duplicates
    const filteredUpcoming = upcomingExams.filter(exam => !completedIds.has(exam.id));
    const filteredOngoing = ongoingExams.filter(exam => !completedIds.has(exam.id));
    const filteredPast = pastExams.filter(exam => !completedIds.has(exam.id));

    // Combine all exams (completed status takes priority)
    const allExams = [...filteredUpcoming, ...filteredOngoing, ...filteredPast, ...completedExams];

    // Filter by status if provided
    if (status) {
      return allExams.filter(exam => exam.status === status);
    }

    return allExams;
  },

  async getExamQuestions(examId: number): Promise<QuestionsResponse> {
    const response = await axiosInstance.get<QuestionsResponse>(`/api/students/exams/${examId}/questions`);
    return response.data;
  },

  async submitExam(examId: number, data: SubmitExamRequest): Promise<SubmitExamResponse> {
    const response = await axiosInstance.post<SubmitExamResponse>(`/api/students/exams/${examId}/submit`, data);
    return response.data;
  },

  async getExamResults(examId: number): Promise<ExamResultsResponse> {
    const response = await axiosInstance.get<ExamResultsResponse>(`/api/students/exams/${examId}/results`);
    return response.data;
  },
};
