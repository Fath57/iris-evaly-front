import { defineStore } from 'pinia';
import { ref } from 'vue';
import { examService } from '../services';

export interface Subject {
  id: number;
  name: string;
}

export interface Class {
  id: number;
  name: string;
}

export interface Attempt {
  id: number;
  score: string;
  percentage?: string;
  passed?: boolean;
  completed_at: string;
  status: string;
  time_spent_seconds?: number;
}

export interface Exam {
  id: number;
  show_results_immediately: boolean;
  results_available: boolean;
  results_released_at: string | null;
  title: string;
  description: string;
  subject: Subject;
  class: Class;
  duration: number | null;
  total_points: number;
  passing_score: number;
  start_date: string;
  end_date: string;
  questions_count: number;
  max_attempts: number;
  attempt_count: number;
  can_attempt: boolean;
  best_score: string | null;
  last_attempt: Attempt | null;
  best_attempt?: Attempt | null;
}

export interface StudentExam extends Exam {
  status?: 'assigned' | 'in_progress' | 'completed' | 'expired';
}

export interface QuestionImage {
  id: number;
  url: string;
  alt_text?: string;
  image_type?: string;
  width?: number;
  height?: number;
}

export interface Question {
  id: number;
  type: 'single_choice' | 'multiple_choice' | 'true_false' | 'open_ended' | 'short_answer' | 'essay' | 'code';
  question_text: string;
  code_snippet?: string;
  code_language?: string;
  points: number;
  order: number;
  images?: QuestionImage[];
  options: QuestionOption[];
}

export interface QuestionOption {
  id: number;
  option_text: string;
  option_key: string;
  images?: QuestionImage[];
}

export interface StudentAnswer {
  question_id: number;
  option_id?: number;
  answer_text?: string;
  time_spent_seconds?: number;
}

export const useExamStore = defineStore('exam', () => {
  const exams = ref<StudentExam[]>([]);
  const currentExam = ref<any | null>(null); // Info de l'examen en cours
  const questions = ref<Question[]>([]);
  const answers = ref<Map<number, StudentAnswer>>(new Map());

  const fetchExams = async (_studentId?: string) => {
    try {
      const fetchedExams = await examService.getExams();
      exams.value = fetchedExams;
      return fetchedExams;
    } catch (error) {
      console.error('Error fetching exams:', error);
      throw error;
    }
  };

  const loadExamQuestions = async (examId: number) => {
    try {
      const response = await examService.getExamQuestions(examId);

      currentExam.value = response.data.exam;
      questions.value = response.data.questions;

      // Initialiser les réponses vides pour chaque question
      answers.value.clear();
      response.data.questions.forEach(question => {
        answers.value.set(question.id, {
          question_id: question.id,
        });
      });

      return response.data;
    } catch (error) {
      console.error('Error loading exam questions:', error);
      throw error;
    }
  };

  const submitExam = async (examId: number, timeSpent: number) => {
    try {
      const answersArray = Array.from(answers.value.values()).filter(answer =>
        answer.option_id !== undefined || answer.answer_text !== undefined
      );

      const result = await examService.submitExam(examId, {
        answers: answersArray,
        time_spent_seconds: timeSpent,
      });

      return result.data;
    } catch (error) {
      console.error('Error submitting exam:', error);
      throw error;
    }
  };

  const fetchExamResults = async (examId: number) => {
    try {
      const results = await examService.getExamResults(examId);
      return results.data;
    } catch (error) {
      console.error('Error fetching exam results:', error);
      throw error;
    }
  };

  return {
    exams,
    currentExam,
    questions,
    answers,
    fetchExams,
    loadExamQuestions,
    submitExam,
    fetchExamResults,
  };
});
