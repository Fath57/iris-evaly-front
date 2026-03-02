<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
    <header class="bg-white dark:bg-gray-800 shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
          <div class="flex items-center space-x-4">
            <img
              src="https://res.cloudinary.com/mediaschool/image/upload/v1/LOGO%20MARQUE%20ECOLE/LOGO_SITE_IRIS_MS_240x117_MAI2023_oiznat"
              alt="IRIS Logo"
              class="h-12 object-contain"
            />
            <h1 class="text-2xl font-bold text-iris-dark dark:text-white">Résultats de l'examen</h1>
          </div>
          <button
            @click="router.push('/exams')"
            class="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-iris-primary transition-smooth font-medium"
          >
            Retour aux examens
          </button>
        </div>
      </div>
    </header>

    <!-- Results not available message -->
    <div v-if="resultsNotAvailable" class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-6 rounded-lg">
        <div class="flex items-center gap-4">
          <svg class="w-12 h-12 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h3 class="text-lg font-semibold text-yellow-800 dark:text-yellow-300">Résultats en attente</h3>
            <p class="text-yellow-700 dark:text-yellow-400 mt-1">
              Les résultats de cet examen ne sont pas encore disponibles. Veuillez attendre que le professeur les publie.
            </p>
          </div>
        </div>
        <button
          @click="router.push('/exams')"
          class="mt-6 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition-smooth"
        >
          Retour aux examens
        </button>
      </div>
    </div>

    <main v-if="!loading && results" class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 mb-8">
        <div class="text-center mb-8">
          <h2 class="text-3xl font-bold text-iris-dark dark:text-white mb-2">{{ results.exam.title }}</h2>
          <p class="text-gray-600 dark:text-gray-400 mb-4">{{ results.exam.description }}</p>
          <div
            :class="[
              'inline-block px-6 py-3 rounded-full text-xl font-bold',
              results.passed ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
            ]"
          >
            {{ results.passed ? 'Réussi ✓' : 'Échoué ✗' }}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div class="bg-gradient-to-br from-iris-primary to-yellow-500 rounded-xl p-6 text-white">
            <p class="text-sm opacity-90 mb-2">Score obtenu</p>
            <p class="text-4xl font-bold">{{ results.score }}</p>
            <p class="text-sm opacity-90 mt-1">/ {{ results.exam.total_points }} points</p>
          </div>

          <div class="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
            <p class="text-sm opacity-90 mb-2">Pourcentage</p>
            <p class="text-4xl font-bold">{{ Math.round(results.percentage) }}%</p>
            <p class="text-sm opacity-90 mt-1">Seuil: {{ results.exam.passing_score }}/{{ results.exam.total_points }}</p>
          </div>

          <div class="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
            <p class="text-sm opacity-90 mb-2">Questions</p>
            <p class="text-4xl font-bold">{{ results.summary.correct_answers }}</p>
            <p class="text-sm opacity-90 mt-1">/ {{ results.summary.total_questions }} correctes</p>
          </div>
        </div>

        <div v-if="results.summary.time_spent" class="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 p-4 mb-6">
          <p class="text-blue-800 dark:text-blue-300">
            <span class="font-semibold">Temps passé:</span> {{ formatTime(results.summary.time_spent) }}
          </p>
        </div>
      </div>

      <div class="space-y-6">
        <h3 class="text-2xl font-bold text-iris-dark dark:text-white">Détail des réponses</h3>

        <div
          v-for="(answer, index) in results.answers"
          :key="answer.question.id"
          class="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden"
        >
          <div class="p-6">
            <div class="flex items-start justify-between mb-4">
              <h4 class="text-lg font-bold text-iris-dark dark:text-white">
                Question {{ index + 1 }}
              </h4>
              <span
                :class="[
                  'px-4 py-2 rounded-full text-sm font-semibold',
                  answer.is_correct
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                ]"
              >
                {{ answer.is_correct ? '✓ Correct' : '✗ Incorrect' }}
              </span>
            </div>

            <p class="text-gray-800 dark:text-gray-200 mb-4 text-lg">{{ answer.question.question_text }}</p>

            <div v-if="answer.question.images && answer.question.images.length > 0" class="mb-6">
              <img
                v-for="image in answer.question.images"
                :key="image.id"
                :src="image.url"
                :alt="image.alt_text || 'Question image'"
                class="w-full max-w-2xl h-64 object-cover rounded-lg shadow-lg mb-2"
              />
            </div>

            <!-- Votre réponse -->
            <div class="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-4">
              <p class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Votre réponse:</p>

              <div v-if="answer.question.type === 'open_ended'">
                <p class="text-gray-800 dark:text-gray-200">{{ answer.answer_text || 'Aucune réponse' }}</p>
              </div>

              <div v-else-if="answer.selected_option" class="space-y-2">
                <div class="p-3 rounded-lg border-2 border-iris-primary bg-yellow-50 dark:bg-yellow-900/20">
                  <p class="text-gray-800 dark:text-gray-200">{{ answer.selected_option.option_text }}</p>
                  <div v-if="answer.selected_option.images && answer.selected_option.images.length > 0" class="mt-2">
                    <img
                      v-for="image in answer.selected_option.images"
                      :key="image.id"
                      :src="image.url"
                      :alt="image.alt_text || 'Option image'"
                      class="w-full max-w-md h-48 object-cover rounded-lg shadow-md"
                    />
                  </div>
                </div>
              </div>

              <div v-else>
                <p class="text-gray-500 dark:text-gray-400 italic">Aucune réponse fournie</p>
              </div>
            </div>

            <!-- Réponses correctes (si autorisées) -->
            <div v-if="results.exam.show_correct_answers !== false" class="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
              <p class="text-sm font-semibold text-green-800 dark:text-green-300 mb-2">Réponse(s) correcte(s):</p>

              <div v-if="answer.question.type === 'open_ended' || answer.question.type === 'short_answer' || answer.question.type === 'essay' || answer.question.type === 'code'">
                <p class="text-green-800 dark:text-green-300 text-sm italic">Les réponses textuelles sont évaluées par l'enseignant</p>
              </div>

              <div v-else-if="answer.correct_answers && answer.correct_answers.length > 0" class="space-y-2">
                <template v-for="correctAnswer in answer.correct_answers" :key="correctAnswer.option?.id || correctAnswer.id">
                  <div
                    v-if="correctAnswer.option"
                    class="p-3 rounded-lg bg-white dark:bg-gray-800 border-2 border-green-300 dark:border-green-600"
                  >
                    <p class="text-gray-800 dark:text-gray-200">{{ correctAnswer.option.option_text }}</p>
                    <div v-if="correctAnswer.option.images && correctAnswer.option.images.length > 0" class="mt-2">
                      <img
                        v-for="image in correctAnswer.option.images"
                        :key="image.id"
                        :src="image.url"
                        :alt="image.alt_text || 'Option image'"
                        class="w-full max-w-md h-48 object-cover rounded-lg shadow-md"
                      />
                    </div>
                  </div>
                </template>
              </div>
            </div>

            <div class="mt-4 flex justify-between items-center text-sm text-gray-600 dark:text-gray-400">
              <span>Points: {{ answer.points_awarded }} / {{ answer.question.points }}</span>
            </div>
          </div>
        </div>
      </div>
    </main>

    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-iris-primary"></div>
      <p class="mt-4 text-gray-600 dark:text-gray-400">Chargement des résultats...</p>
    </div>

    <div v-if="error" class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 p-6 rounded-lg">
        <p class="text-red-800 dark:text-red-300 font-semibold">{{ error }}</p>
        <button
          @click="router.push('/exams')"
          class="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-smooth"
        >
          Retour aux examens
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useExamStore } from '../stores/exam';

const router = useRouter();
const route = useRoute();
const examStore = useExamStore();

const loading = ref(true);
const results = ref<any>(null);
const error = ref<string | null>(null);
const resultsNotAvailable = ref(false);

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins} min ${secs} s`;
};

onMounted(async () => {
  try {
    const examId = Number(route.params.studentExamId);

    const data = await examStore.fetchExamResults(examId);
    results.value = data;
  } catch (err: any) {
    console.error('Error loading results:', err);
    // Vérifier si les résultats ne sont pas encore disponibles
    if (err.response?.status === 403 && err.response?.data?.results_available === false) {
      resultsNotAvailable.value = true;
    } else {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des résultats';
    }
  } finally {
    loading.value = false;
  }
});
</script>
