<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900" :class="{ 'pointer-events-none': isTimedOut || isTabBlocked || isSubmitting }" @contextmenu.prevent>
    <header class="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
          <div class="flex items-center space-x-4">
            <img
              src="https://res.cloudinary.com/mediaschool/image/upload/v1/LOGO%20MARQUE%20ECOLE/LOGO_SITE_IRIS_MS_240x117_MAI2023_oiznat"
              alt="IRIS Logo"
              class="h-10 object-contain"
            />
            <div>
              <h1 class="text-xl font-bold text-iris-dark dark:text-white">{{ examStore.currentExam?.title }}</h1>
              <div class="flex items-center space-x-2 mt-1">
                <span class="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                  {{ examStore.currentExam?.subject?.name || 'Examen' }}
                </span>
              </div>
            </div>
          </div>
          <div v-if="examStore.currentExam?.duration_minutes" class="text-right">
            <p class="text-sm text-gray-600 dark:text-gray-400">Temps restant</p>
            <p :class="['text-2xl font-bold', timeWarning ? 'text-red-600' : 'text-iris-dark dark:text-white']">
              {{ formatTime(timeRemaining) }}
            </p>
          </div>
        </div>
      </div>
    </header>

    <main v-if="!loading && examStore.currentExam" class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-6">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-lg font-semibold text-gray-700 dark:text-gray-300">
              Progression: {{ answeredCount }} / {{ examStore.questions.length }} questions
            </h2>
            <p class="text-sm text-iris-primary font-medium mt-1">
              {{ progressPercentage.toFixed(0) }}% complété
            </p>
          </div>
          <div class="text-sm text-gray-600 dark:text-gray-400">
            Question {{ currentQuestionIndex + 1 }} sur {{ examStore.questions.length }}
          </div>
        </div>
        <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 shadow-inner">
          <div
            class="bg-gradient-to-r from-iris-primary to-yellow-500 h-3 rounded-full transition-all duration-500"
            :style="{ width: `${progressPercentage}%` }"
          ></div>
        </div>
      </div>

      <div v-if="currentQuestion" class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 mb-6">
        <div class="space-y-6">
          <div>
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-2xl font-bold text-iris-dark dark:text-white">
                Question {{ currentQuestionIndex + 1 }}
              </h3>
              <span class="px-3 py-1 rounded-full text-sm font-semibold bg-iris-primary/10 text-iris-primary">
                {{ currentQuestion.points }} point{{ currentQuestion.points > 1 ? 's' : '' }}
              </span>
            </div>
            <p class="text-lg text-gray-800 dark:text-gray-200 leading-relaxed mb-4">{{ currentQuestion.question_text }}</p>
            <div v-if="currentQuestion.images && currentQuestion.images.length > 0" class="mb-6">
              <img
                v-for="image in currentQuestion.images"
                :key="image.id"
                :src="image.url"
                :alt="image.alt_text || 'Question image'"
                class="w-full max-w-2xl h-64 object-cover rounded-lg shadow-lg mb-2"
              />
            </div>
          </div>

          <!-- Single Choice -->
          <div v-if="currentQuestion.type === 'single_choice'" class="space-y-3">
            <div
              v-for="option in currentQuestion.options"
              :key="option.id"
              @click="selectSingleOption(option.id)"
              :class="[
                'p-4 border-2 rounded-lg cursor-pointer transition-smooth',
                isOptionSelected(option.id)
                  ? 'border-iris-primary bg-yellow-50 dark:bg-yellow-900/20'
                  : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
              ]"
            >
              <div class="flex items-start space-x-3">
                <div class="mt-1">
                  <div
                    :class="[
                      'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                      isOptionSelected(option.id)
                        ? 'border-iris-primary bg-iris-primary'
                        : 'border-gray-400 dark:border-gray-500'
                    ]"
                  >
                    <div v-if="isOptionSelected(option.id)" class="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                </div>
                <div class="flex-1">
                  <p class="text-gray-800 dark:text-gray-200">{{ option.option_text }}</p>
                  <div v-if="option.images && option.images.length > 0" class="mt-2">
                    <img
                      v-for="image in option.images"
                      :key="image.id"
                      :src="image.url"
                      :alt="image.alt_text || 'Option image'"
                      class="w-full max-w-md h-48 object-cover rounded-lg shadow-md mb-2"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Multiple Choice -->
          <div v-else-if="currentQuestion.type === 'multiple_choice'" class="space-y-3">
            <div
              v-for="option in currentQuestion.options"
              :key="option.id"
              @click="toggleMultipleOption(option.id)"
              :class="[
                'p-4 border-2 rounded-lg cursor-pointer transition-smooth',
                isOptionSelected(option.id)
                  ? 'border-iris-primary bg-yellow-50 dark:bg-yellow-900/20'
                  : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
              ]"
            >
              <div class="flex items-start space-x-3">
                <div class="mt-1">
                  <div
                    :class="[
                      'w-5 h-5 border-2 flex items-center justify-center',
                      isOptionSelected(option.id)
                        ? 'border-iris-primary bg-iris-primary'
                        : 'border-gray-400 dark:border-gray-500'
                    ]"
                  >
                    <svg v-if="isOptionSelected(option.id)" class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/>
                    </svg>
                  </div>
                </div>
                <div class="flex-1">
                  <p class="text-gray-800 dark:text-gray-200">{{ option.option_text }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- True/False -->
          <div v-else-if="currentQuestion.type === 'true_false'" class="space-y-3">
            <div
              v-for="option in currentQuestion.options"
              :key="option.id"
              @click="selectSingleOption(option.id)"
              :class="[
                'p-4 border-2 rounded-lg cursor-pointer transition-smooth',
                isOptionSelected(option.id)
                  ? 'border-iris-primary bg-yellow-50 dark:bg-yellow-900/20'
                  : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
              ]"
            >
              <div class="flex items-center space-x-3">
                <div
                  :class="[
                    'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                    isOptionSelected(option.id)
                      ? 'border-iris-primary bg-iris-primary'
                      : 'border-gray-400 dark:border-gray-500'
                  ]"
                >
                  <div v-if="isOptionSelected(option.id)" class="w-2 h-2 bg-white rounded-full"></div>
                </div>
                <p class="text-gray-800 dark:text-gray-200 font-medium">{{ option.option_text }}</p>
              </div>
            </div>
          </div>

          <!-- Open Ended -->
          <div v-else-if="currentQuestion.type === 'open_ended'">
            <textarea
              v-model="currentAnswer.answer_text"
              rows="6"
              class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-iris-primary focus:border-transparent outline-none transition-smooth resize-none"
              placeholder="Saisissez votre réponse ici..."
            ></textarea>
          </div>

          <!-- Short Answer -->
          <div v-else-if="currentQuestion.type === 'short_answer'">
            <textarea
              v-model="currentAnswer.answer_text"
              rows="3"
              class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-iris-primary focus:border-transparent outline-none transition-smooth resize-none"
              placeholder="Saisissez votre réponse courte ici..."
            ></textarea>
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-2">Réponse courte attendue (quelques lignes)</p>
          </div>

          <!-- Essay -->
          <div v-else-if="currentQuestion.type === 'essay'">
            <textarea
              v-model="currentAnswer.answer_text"
              rows="12"
              class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-iris-primary focus:border-transparent outline-none transition-smooth"
              placeholder="Rédigez votre dissertation ici..."
            ></textarea>
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-2">Réponse détaillée attendue (dissertation)</p>
          </div>

          <!-- Code -->
          <div v-else-if="currentQuestion.type === 'code'" class="space-y-4">
            <!-- Affichage du code snippet si présent -->
            <div v-if="currentQuestion.code_snippet" class="rounded-lg overflow-hidden">
              <div class="flex items-center justify-between bg-gray-800 px-4 py-2">
                <span class="text-gray-300 text-sm font-medium">
                  {{ getLanguageLabel(currentQuestion.code_language) }}
                </span>
                <button
                  type="button"
                  @click="copyCode(currentQuestion.code_snippet)"
                  class="text-gray-400 hover:text-white text-sm flex items-center gap-1 transition-colors"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                  </svg>
                  Copier
                </button>
              </div>
              <pre class="bg-gray-900 text-green-400 p-4 overflow-x-auto text-sm font-mono leading-relaxed"><code>{{ currentQuestion.code_snippet }}</code></pre>
            </div>

            <!-- Zone de réponse code -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Votre réponse (code)
              </label>
              <textarea
                v-model="currentAnswer.answer_text"
                rows="12"
                class="w-full px-4 py-3 bg-gray-900 text-green-400 border border-gray-700 rounded-lg focus:ring-2 focus:ring-iris-primary focus:border-transparent outline-none transition-smooth font-mono text-sm"
                placeholder="// Écrivez votre code ici..."
                spellcheck="false"
              ></textarea>
              <p class="text-sm text-gray-500 dark:text-gray-400 mt-2">Écrivez votre code de réponse ci-dessus</p>
            </div>
          </div>
        </div>
      </div>

      <div class="flex justify-between items-center mb-8">
        <button
          @click="previousQuestion"
          :disabled="currentQuestionIndex === 0"
          class="px-6 py-3 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold rounded-lg transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Précédent
        </button>

        <button
          v-if="currentQuestionIndex < examStore.questions.length - 1"
          @click="nextQuestion"
          class="px-6 py-3 bg-iris-primary hover:bg-yellow-500 text-white font-semibold rounded-lg transition-smooth"
        >
          Suivant
        </button>

        <button
          v-else
          @click="confirmSubmit"
          class="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-smooth"
        >
          Soumettre l'examen
        </button>
      </div>

      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
        <h3 class="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">Navigation rapide</h3>
        <div class="grid grid-cols-5 sm:grid-cols-10 gap-2">
          <button
            v-for="(question, index) in examStore.questions"
            :key="question.id"
            @click="goToQuestion(index)"
            :class="[
              'p-3 rounded-lg font-semibold transition-smooth',
              currentQuestionIndex === index
                ? 'bg-iris-primary text-white'
                : isQuestionAnswered(index)
                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            ]"
          >
            {{ index + 1 }}
          </button>
        </div>
      </div>
    </main>

    <!-- Submit Confirmation Modal -->
    <div v-if="showSubmitModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6">
        <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-4">Confirmer la soumission</h3>
        <p class="text-gray-600 dark:text-gray-400 mb-6">
          Êtes-vous sûr de vouloir soumettre cet examen? Vous avez répondu à {{ answeredCount }} / {{ examStore.questions.length }} questions.
        </p>
        <div class="flex gap-3">
          <button
            @click="showSubmitModal = false"
            class="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-medium rounded-lg"
          >
            Annuler
          </button>
          <button
            @click="submitExam"
            :disabled="isSubmitting"
            class="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ isSubmitting ? 'Soumission...' : 'Soumettre' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Timeout Modal -->
    <div v-if="showTimeoutModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 pointer-events-auto">
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6 text-center">
        <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
          <svg class="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
        </div>
        <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Temps écoulé</h3>
        <p v-if="submissionSuccess" class="text-green-600 dark:text-green-400 mb-4">
          Vos réponses ont été soumises avec succès.
        </p>
        <p v-else-if="submissionError" class="text-red-600 dark:text-red-400 mb-4">
          Erreur: {{ submissionError }}
        </p>
        <p v-else class="text-gray-600 dark:text-gray-400 mb-4">
          Soumission en cours...
        </p>
        <p class="text-sm text-gray-500 dark:text-gray-500 mb-6">
          Vous avez répondu à {{ answeredCount }} / {{ examStore.questions.length }} questions.
        </p>
        <button
          @click="redirectAfterTimeout"
          :disabled="!submissionSuccess && !submissionError"
          class="w-full px-4 py-3 bg-iris-primary hover:bg-yellow-500 text-white font-semibold rounded-lg transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ submissionSuccess || submissionError ? 'Retour aux examens' : 'Soumission en cours...' }}
        </button>
      </div>
    </div>

    <!-- Tab Change Modal -->
    <div v-if="showTabChangeModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 pointer-events-auto">
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6 text-center">
        <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
          <svg class="w-8 h-8 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
          </svg>
        </div>
        <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Changement de fenêtre détecté</h3>
        <p v-if="submissionSuccess" class="text-green-600 dark:text-green-400 mb-4">
          Votre examen a été soumis avec succès.
        </p>
        <p v-else-if="submissionError" class="text-red-600 dark:text-red-400 mb-4">
          Erreur: {{ submissionError }}
        </p>
        <p v-else class="text-gray-600 dark:text-gray-400 mb-4">
          Soumission en cours...
        </p>
        <p class="text-sm text-gray-500 dark:text-gray-500 mb-6">
          Vous avez répondu à {{ answeredCount }} / {{ examStore.questions.length }} questions.
        </p>
        <button
          @click="redirectAfterTimeout"
          :disabled="!submissionSuccess && !submissionError"
          class="w-full px-4 py-3 bg-iris-primary hover:bg-yellow-500 text-white font-semibold rounded-lg transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ submissionSuccess || submissionError ? 'Retour aux examens' : 'Soumission en cours...' }}
        </button>
      </div>
    </div>

    <!-- Overlay de blocage -->
    <div v-if="(isTimedOut || isTabBlocked) && !showTimeoutModal && !showTabChangeModal" class="fixed inset-0 z-40 bg-black/50 cursor-not-allowed"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useExamStore } from '../stores/exam';
import type { Question, StudentAnswer } from '../stores/exam';

const router = useRouter();
const route = useRoute();
const examStore = useExamStore();

const loading = ref(true);
const currentQuestionIndex = ref(0);
const showSubmitModal = ref(false);
const showTimeoutModal = ref(false);
const showTabChangeModal = ref(false);
const isTimedOut = ref(false);
const isTabBlocked = ref(false);
const isSubmitting = ref(false);
const examStartTime = ref(Date.now());
const timeRemaining = ref(0);
const timeWarning = ref(false);
let timerInterval: number | null = null;

const currentQuestion = computed(() => examStore.questions[currentQuestionIndex.value]);

const currentAnswer = computed({
  get: () => {
    const answer = examStore.answers.get(currentQuestion.value?.id);
    return answer || { question_id: currentQuestion.value?.id };
  },
  set: (value: StudentAnswer) => {
    if (currentQuestion.value) {
      examStore.answers.set(currentQuestion.value.id, value);
    }
  }
});

const answeredCount = computed(() => {
  return Array.from(examStore.answers.values()).filter(answer =>
    answer.option_id !== undefined || answer.answer_text
  ).length;
});

const progressPercentage = computed(() => {
  return examStore.questions.length > 0
    ? (answeredCount.value / examStore.questions.length) * 100
    : 0;
});

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const codeLanguages: Record<string, string> = {
  javascript: 'JavaScript',
  python: 'Python',
  java: 'Java',
  php: 'PHP',
  csharp: 'C#',
  cpp: 'C++',
  c: 'C',
  html: 'HTML',
  css: 'CSS',
  sql: 'SQL',
  bash: 'Bash',
  typescript: 'TypeScript',
  ruby: 'Ruby',
  go: 'Go',
  rust: 'Rust',
  other: 'Autre',
};

const getLanguageLabel = (lang: string | undefined) => {
  if (!lang) return 'Code';
  return codeLanguages[lang] || lang;
};

const copyCode = async (code: string) => {
  try {
    await navigator.clipboard.writeText(code);
  } catch (err) {
    console.error('Failed to copy code:', err);
  }
};

const startTimer = () => {
  if (timerInterval) clearInterval(timerInterval);

  timerInterval = window.setInterval(() => {
    timeRemaining.value = Math.max(0, timeRemaining.value - 1);
    timeWarning.value = timeRemaining.value <= 300; // 5 minutes warning

    if (timeRemaining.value === 0) {
      handleTimeout();
    }
  }, 1000);
};

const handleTimeout = () => {
  if (timerInterval) clearInterval(timerInterval);
  isTimedOut.value = true;
  showTimeoutModal.value = true;
  showSubmitModal.value = false;
  submitExamOnTimeout();
};

const handleVisibilityChange = () => {
  if (document.hidden && !isTimedOut.value && !isTabBlocked.value && !isSubmitting.value) {
    handleTabChange();
  }
};

const handleTabChange = () => {
  if (timerInterval) clearInterval(timerInterval);
  isTabBlocked.value = true;
  showTabChangeModal.value = true;
  showSubmitModal.value = false;
  submitExamOnTimeout();
};

const isOptionSelected = (optionId: number) => {
  return currentAnswer.value.option_id === optionId;
};

const selectSingleOption = (optionId: number) => {
  const answer = { ...currentAnswer.value };
  answer.option_id = optionId;
  examStore.answers.set(currentQuestion.value.id, answer);
};

const toggleMultipleOption = (optionId: number) => {
  // Pour multiple choice, on stocke le premier sélectionné pour simplifier
  // (l'API attend option_id au singulier)
  const answer = { ...currentAnswer.value };
  if (answer.option_id === optionId) {
    delete answer.option_id;
  } else {
    answer.option_id = optionId;
  }
  examStore.answers.set(currentQuestion.value.id, answer);
};

const nextQuestion = () => {
  if (currentQuestionIndex.value < examStore.questions.length - 1) {
    currentQuestionIndex.value++;
  }
};

const previousQuestion = () => {
  if (currentQuestionIndex.value > 0) {
    currentQuestionIndex.value--;
  }
};

const goToQuestion = (index: number) => {
  currentQuestionIndex.value = index;
};

const isQuestionAnswered = (index: number) => {
  const question = examStore.questions[index];
  const answer = examStore.answers.get(question.id);
  return answer && (answer.option_id !== undefined || answer.answer_text);
};

const confirmSubmit = () => {
  showSubmitModal.value = true;
};

const submissionSuccess = ref(false);
const submissionError = ref<string | null>(null);

const submitExamOnTimeout = async () => {
  if (isSubmitting.value) return;
  isSubmitting.value = true;
  submissionError.value = null;

  try {
    const timeSpent = Math.floor((Date.now() - examStartTime.value) / 1000);
    const examId = Number(route.params.studentExamId);

    await examStore.submitExam(examId, timeSpent);
    submissionSuccess.value = true;
    console.log('Examen soumis avec succès');
  } catch (error: any) {
    console.error('Submit error on timeout:', error);
    submissionError.value = error?.response?.data?.message || 'Erreur lors de la soumission';
  }
};

const redirectAfterTimeout = () => {
  router.push('/exams');
};

const submitExam = async () => {
  if (isSubmitting.value || isTimedOut.value) return;
  isSubmitting.value = true;

  try {
    const timeSpent = Math.floor((Date.now() - examStartTime.value) / 1000);
    const examId = Number(route.params.studentExamId);

    await examStore.submitExam(examId, timeSpent);

    if (timerInterval) clearInterval(timerInterval);

    router.push('/exams');
  } catch (error) {
    console.error('Submit error:', error);
    isSubmitting.value = false;
    alert('Erreur lors de la soumission de l\'examen. Veuillez réessayer.');
  }
};

onMounted(async () => {
  try {
    const examId = Number(route.params.studentExamId);

    const data = await examStore.loadExamQuestions(examId);

    examStartTime.value = Date.now();

    if (data.exam.duration_minutes) {
      timeRemaining.value = data.exam.duration_minutes * 60;
      startTimer();
    }

    // Détecter le changement d'onglet/fenêtre
    document.addEventListener('visibilitychange', handleVisibilityChange);
  } catch (error) {
    console.error('Error loading exam:', error);
    router.push('/exams');
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval);
  document.removeEventListener('visibilitychange', handleVisibilityChange);
});
</script>
