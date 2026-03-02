<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
    <header class="bg-white dark:bg-gray-800 shadow-sm transition-colors duration-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
          <div class="flex items-center space-x-4">
            <img
              src="https://res.cloudinary.com/mediaschool/image/upload/v1/LOGO%20MARQUE%20ECOLE/LOGO_SITE_IRIS_MS_240x117_MAI2023_oiznat"
              alt="IRIS Logo"
              class="h-12 object-contain"
            />
            <div>
              <h1 class="text-2xl font-bold text-iris-dark dark:text-white">Mes Examens</h1>
              <div class="flex items-center space-x-3 mt-1">
                <p class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ authStore.user?.full_name }}</p>
                <span class="text-gray-400">•</span>
                <p class="text-sm text-gray-600 dark:text-gray-400">{{ authStore.user?.class_name || 'Bac+3 Digital' }}</p>
                <span class="text-gray-400">•</span>
                <p class="text-sm text-gray-600 dark:text-gray-400">{{ authStore.user?.academic_year || '2024-2025' }}</p>
              </div>
            </div>
          </div>
          <div class="flex items-center space-x-4">
            <ThemeToggle />
            <button
              @click="router.push('/profile')"
              class="p-2 text-gray-700 dark:text-gray-300 hover:text-iris-primary transition-smooth"
              title="Mon profil"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
            </button>
            <button
              @click="handleLogout"
              class="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-iris-primary transition-smooth font-medium"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8 bg-gradient-to-r from-iris-primary to-yellow-500 rounded-2xl overflow-hidden shadow-lg">
        <div class="relative h-64">
          <div
            v-for="(slide, index) in slides"
            :key="index"
            :class="['absolute inset-0 transition-opacity duration-700', currentSlide === index ? 'opacity-100' : 'opacity-0']"
          >
            <img
              :src="slide.image"
              :alt="slide.title"
              class="absolute inset-0 w-full h-full object-cover opacity-30"
            />
            <div class="relative h-full flex items-center justify-center text-center p-8">
              <div>
                <h2 class="text-4xl font-bold text-white mb-4">{{ slide.title }}</h2>
                <p class="text-xl text-white opacity-90">{{ slide.description }}</p>
              </div>
            </div>
          </div>
          <div class="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
            <button
              v-for="(_, index) in slides"
              :key="index"
              @click="currentSlide = index"
              :class="['w-3 h-3 rounded-full transition-smooth', currentSlide === index ? 'bg-white' : 'bg-white/50']"
            ></button>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <button
          @click="router.push('/progress')"
          class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 transition-all duration-300 hover:shadow-lg hover:scale-105 text-left"
        >
          <div class="flex items-center justify-between mb-2">
            <h3 class="text-sm font-medium text-gray-600 dark:text-gray-400">Moyenne générale</h3>
            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
            </svg>
          </div>
          <p class="text-3xl font-bold text-iris-primary">15.8/20</p>
          <p class="text-xs text-green-600 dark:text-green-400 mt-1">+0.5 ce mois</p>
        </button>

        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 transition-all duration-300 hover:shadow-lg">
          <div class="flex items-center justify-between mb-2">
            <h3 class="text-sm font-medium text-gray-600 dark:text-gray-400">Rang en classe</h3>
          </div>
          <p class="text-3xl font-bold text-blue-600 dark:text-blue-400">8/32</p>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Classe: Bac+3 Digital</p>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 transition-all duration-300 hover:shadow-lg">
          <div class="flex items-center justify-between mb-2">
            <h3 class="text-sm font-medium text-gray-600 dark:text-gray-400">Examens réussis</h3>
          </div>
          <p class="text-3xl font-bold text-green-600 dark:text-green-400">12/15</p>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Taux: 80%</p>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 transition-all duration-300 hover:shadow-lg">
          <div class="flex items-center justify-between mb-2">
            <h3 class="text-sm font-medium text-gray-600 dark:text-gray-400">Prochains examens</h3>
          </div>
          <p class="text-3xl font-bold text-orange-600 dark:text-orange-400">{{ filteredExams.filter(e => e.status === 'assigned').length }}</p>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">À préparer</p>
        </div>
      </div>

      <div class="mb-8">
        <div class="flex flex-wrap gap-3">
          <button
            v-for="filter in filters"
            :key="filter.value"
            @click="activeFilter = filter.value"
            :class="[
              'px-6 py-2 rounded-lg font-medium transition-smooth',
              activeFilter === filter.value
                ? 'bg-iris-primary text-white'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            ]"
          >
            {{ filter.label }}
          </button>
        </div>
      </div>

      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-iris-primary"></div>
        <p class="mt-4 text-gray-600">Chargement des examens...</p>
      </div>

      <div v-else-if="filteredExams.length === 0" class="text-center py-12">
        <p class="text-gray-600 dark:text-gray-400 text-lg">Aucun examen trouvé</p>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="studentExam in filteredExams"
          :key="studentExam.id"
          class="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl hover:scale-105"
        >
          <div class="p-6">
            <div class="flex items-start justify-between mb-4">
              <div class="flex-1">
                <h3 class="text-xl font-bold text-iris-dark dark:text-white mb-2">{{ studentExam.title }}</h3>
                <div class="flex items-center space-x-2 mb-2">
                  <span class="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                    {{ studentExam.subject.name }}
                  </span>
                  <span
                    :class="[
                      'px-3 py-1 rounded-full text-xs font-semibold',
                      getStatusClass(studentExam.status)
                    ]"
                  >
                    {{ getStatusLabel(studentExam.status) }}
                  </span>
                </div>
                <p class="text-xs text-gray-500 dark:text-gray-400">{{ studentExam.class.name }}</p>
              </div>
            </div>

            <p class="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">{{ studentExam.description }}</p>

            <div class="space-y-2 mb-6 text-sm text-gray-700 dark:text-gray-300">
              <div class="flex items-center justify-between">
                <span>Questions:</span>
                <span class="font-semibold">{{ studentExam.questions_count }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span>Points:</span>
                <span class="font-semibold">{{ studentExam.total_points }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span>Disponible:</span>
                <span class="font-semibold">{{ formatDate(studentExam.start_date) }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span>Expire:</span>
                <span class="font-semibold">{{ formatDate(studentExam.end_date) }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span>Tentatives:</span>
                <span class="font-semibold">{{ studentExam.attempt_count }}/{{ studentExam.max_attempts }}</span>
              </div>
            </div>

            <!-- Examen complété -->
            <template v-if="studentExam.status === 'completed'">
              <button
                v-if="studentExam.results_available"
                @click="viewResults(studentExam.id)"
                class="w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-3 rounded-lg transition-smooth"
              >
                Voir les résultats
              </button>
              <div
                v-else
                class="w-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 font-medium py-3 rounded-lg text-center flex items-center justify-center gap-2"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Résultats en attente
              </div>
            </template>

            <!-- Peut commencer l'examen -->
            <button
              v-else-if="canStartExam(studentExam)"
              @click="startExam(studentExam.id)"
              class="w-full bg-iris-primary hover:bg-yellow-500 text-white font-semibold py-3 rounded-lg transition-smooth"
            >
              {{ studentExam.status === 'in_progress' ? 'Continuer' : 'Commencer' }}
            </button>

            <!-- Non disponible -->
            <div v-else class="w-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 font-semibold py-3 rounded-lg text-center">
              Non disponible
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useExamStore, type StudentExam } from '../stores/exam';
import ThemeToggle from '../components/ThemeToggle.vue';

const router = useRouter();
const authStore = useAuthStore();
const examStore = useExamStore();

const loading = ref(true);
const activeFilter = ref('all');
const currentSlide = ref(0);

const slides = [
  {
    title: 'IRIS - École de Création',
    description: 'Formation en Design, Digital & Management',
    image: 'https://images.pexels.com/photos/1595391/pexels-photo-1595391.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    title: 'Programmes Bac+2 à Bac+5',
    description: 'Diplômes reconnus par l\'État',
    image: 'https://images.pexels.com/photos/267885/pexels-photo-267885.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    title: 'Campus Moderne',
    description: 'Équipements professionnels et espaces collaboratifs',
    image: 'https://images.pexels.com/photos/256490/pexels-photo-256490.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    title: 'Insertion Professionnelle',
    description: '85% de nos diplômés en emploi sous 6 mois',
    image: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
];

const filters = [
  { label: 'Tous', value: 'all' },
  { label: 'À venir', value: 'assigned' },
  { label: 'En cours', value: 'in_progress' },
  { label: 'Terminés', value: 'completed' },
  { label: 'Expirés', value: 'expired' },
];

const filteredExams = computed(() => {
  if (activeFilter.value === 'all') {
    return examStore.exams;
  }
  return examStore.exams.filter(exam => exam.status === activeFilter.value);
});

const getStatusClass = (status: string) => {
  const classes = {
    assigned: 'bg-blue-100 text-blue-800',
    in_progress: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-green-100 text-green-800',
    expired: 'bg-red-100 text-red-800',
  };
  return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800';
};

const getStatusLabel = (status: string) => {
  const labels = {
    assigned: 'À venir',
    in_progress: 'En cours',
    completed: 'Terminé',
    expired: 'Expiré',
  };
  return labels[status as keyof typeof labels] || status;
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const isExamStillOpen = (studentExam: StudentExam) => {
  const now = new Date();
  const startTime = new Date(studentExam.start_date);
  const endTime = new Date(studentExam.end_date);
  return now >= startTime && now <= endTime;
};

const canStartExam = (studentExam: StudentExam) => {
  return (
    studentExam.can_attempt &&
    (studentExam.status === 'assigned' || studentExam.status === 'in_progress') &&
    isExamStillOpen(studentExam)
  );
};

const startExam = (studentExamId: number) => {
  router.push(`/exam/${studentExamId}`);
};

const viewResults = (studentExamId: number) => {
  router.push(`/results/${studentExamId}`);
};

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};

let slideInterval: number | null = null;

onMounted(async () => {
  try {
    if (authStore.user?.id) {
      await examStore.fetchExams(authStore.user.id);
    }

    slideInterval = window.setInterval(() => {
      currentSlide.value = (currentSlide.value + 1) % slides.length;
    }, 5000);
  } catch (error) {
    console.error('Error loading exams:', error);
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => {
  if (slideInterval) {
    clearInterval(slideInterval);
  }
});
</script>
