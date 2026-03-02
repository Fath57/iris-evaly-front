<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
    <header class="bg-white dark:bg-gray-800 shadow-sm transition-colors duration-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
          <div class="flex items-center space-x-4">
            <button
              @click="router.push('/exams')"
              class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-smooth"
            >
              <svg class="w-6 h-6 text-gray-700 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
              </svg>
            </button>
            <h1 class="text-2xl font-bold text-iris-dark dark:text-white">Ma Progression</h1>
          </div>
          <div class="flex items-center space-x-4">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div
          v-for="subject in subjects"
          :key="subject.name"
          class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 transition-colors duration-300"
        >
          <div class="flex items-center justify-between mb-6">
            <div>
              <h3 class="text-xl font-bold text-iris-dark dark:text-white">{{ subject.name }}</h3>
              <p class="text-sm text-gray-600 dark:text-gray-400">{{ subject.examsCount }} examens</p>
            </div>
            <div class="text-right">
              <p class="text-3xl font-bold" :style="{ color: subject.color }">{{ subject.average }}/20</p>
              <p class="text-xs" :class="subject.trend >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'">
                {{ subject.trend >= 0 ? '+' : '' }}{{ subject.trend }} pts
              </p>
            </div>
          </div>

          <div class="space-y-4">
            <div class="flex items-center justify-between text-sm">
              <span class="text-gray-600 dark:text-gray-400">Meilleure note</span>
              <span class="font-semibold text-iris-dark dark:text-white">{{ subject.bestScore }}/20</span>
            </div>
            <div class="flex items-center justify-between text-sm">
              <span class="text-gray-600 dark:text-gray-400">Dernière note</span>
              <span class="font-semibold text-iris-dark dark:text-white">{{ subject.lastScore }}/20</span>
            </div>
          </div>

          <div class="mt-6">
            <div class="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400 mb-2">
              <span>Évolution sur {{ subject.scores.length }} examens</span>
            </div>
            <div class="relative h-32">
              <svg class="w-full h-full" viewBox="0 0 400 120" preserveAspectRatio="none">
                <defs>
                  <linearGradient :id="`gradient-${subject.name}`" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" :style="{ stopColor: subject.color, stopOpacity: 0.3 }" />
                    <stop offset="100%" :style="{ stopColor: subject.color, stopOpacity: 0.05 }" />
                  </linearGradient>
                </defs>

                <polyline
                  :fill="`url(#gradient-${subject.name})`"
                  :stroke="subject.color"
                  stroke-width="2"
                  :points="generateChartPoints(subject.scores, true)"
                />

                <polyline
                  fill="none"
                  :stroke="subject.color"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  :points="generateChartPoints(subject.scores, false)"
                />

                <circle
                  v-for="(score, index) in subject.scores"
                  :key="index"
                  :cx="(index / (subject.scores.length - 1)) * 400"
                  :cy="120 - ((score / 20) * 100)"
                  r="4"
                  :fill="subject.color"
                  class="cursor-pointer hover:r-6 transition-all"
                >
                  <title>Examen {{ index + 1 }}: {{ score }}/20</title>
                </circle>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 transition-colors duration-300">
        <h3 class="text-2xl font-bold text-iris-dark dark:text-white mb-6">Comparaison des matières</h3>
        <div class="space-y-6">
          <div v-for="subject in subjects" :key="subject.name">
            <div class="flex items-center justify-between mb-2">
              <span class="font-semibold text-iris-dark dark:text-white">{{ subject.name }}</span>
              <span class="text-sm font-medium" :style="{ color: subject.color }">{{ subject.average }}/20</span>
            </div>
            <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-1000 ease-out"
                :style="{ width: `${(subject.average / 20) * 100}%`, backgroundColor: subject.color }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import ThemeToggle from '../components/ThemeToggle.vue';

const router = useRouter();

const subjects = ref([
  {
    name: 'Développement Web',
    average: 16.5,
    trend: 1.2,
    bestScore: 18.5,
    lastScore: 17,
    examsCount: 8,
    scores: [14, 15, 14.5, 16, 17, 16.5, 18.5, 17],
    color: '#3b82f6',
  },
  {
    name: 'Design UX/UI',
    average: 17.2,
    trend: 0.8,
    bestScore: 19,
    lastScore: 18,
    examsCount: 6,
    scores: [15, 16.5, 17, 18, 19, 18],
    color: '#8b5cf6',
  },
  {
    name: 'Marketing Digital',
    average: 14.8,
    trend: -0.5,
    bestScore: 16.5,
    lastScore: 14,
    examsCount: 7,
    scores: [15, 15.5, 16, 16.5, 15, 14.5, 14],
    color: '#f59e0b',
  },
  {
    name: 'Gestion de Projet',
    average: 15.5,
    trend: 1.5,
    bestScore: 17.5,
    lastScore: 17.5,
    examsCount: 5,
    scores: [13, 14.5, 15, 16.5, 17.5],
    color: '#10b981',
  },
  {
    name: 'Communication',
    average: 16.0,
    trend: 0.3,
    bestScore: 17,
    lastScore: 16.5,
    examsCount: 6,
    scores: [14.5, 15.5, 16, 16.5, 17, 16.5],
    color: '#ec4899',
  },
  {
    name: 'Anglais Professionnel',
    average: 15.2,
    trend: 0.7,
    bestScore: 16.5,
    lastScore: 16,
    examsCount: 6,
    scores: [14, 14.5, 15, 15.5, 16.5, 16],
    color: '#06b6d4',
  },
]);

const generateChartPoints = (scores: number[], withBase: boolean): string => {
  const points: string[] = [];
  const width = 400;
  const height = 120;

  if (withBase) {
    points.push('0,120');
  }

  scores.forEach((score, index) => {
    const x = (index / (scores.length - 1)) * width;
    const y = height - ((score / 20) * 100);
    points.push(`${x},${y}`);
  });

  if (withBase) {
    points.push(`${width},120`);
  }

  return points.join(' ');
};
</script>
