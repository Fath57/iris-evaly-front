<template>
  <transition name="intro-fade">
    <div
      v-if="show"
      class="fixed inset-0 z-50 flex items-center justify-center bg-white dark:bg-gray-900"
    >
      <div class="text-center">
        <div class="relative mb-8">
          <div class="absolute inset-0 flex items-center justify-center">
            <div
              class="w-32 h-32 rounded-full bg-iris-primary opacity-20 animate-ping"
              style="animation-duration: 2s;"
            ></div>
          </div>

          <div class="relative z-10 animate-scale-in">
            <img
              src="https://res.cloudinary.com/mediaschool/image/upload/v1/LOGO%20MARQUE%20ECOLE/LOGO_SITE_IRIS_MS_240x117_MAI2023_oiznat"
              alt="IRIS Logo"
              class="h-24 mx-auto object-contain"
            />
          </div>
        </div>

        <div class="space-y-4 animate-slide-up">
          <h1 class="text-4xl font-bold text-iris-dark dark:text-white">
            {{ title }}
          </h1>
          <p class="text-xl text-gray-600 dark:text-gray-400">{{ subtitle }}</p>

          <div class="flex items-center justify-center space-x-2 mt-8">
            <div
              v-for="i in 3"
              :key="i"
              class="w-3 h-3 rounded-full bg-iris-primary animate-pulse"
              :style="{ animationDelay: `${i * 0.2}s` }"
            ></div>
          </div>
        </div>

        <div class="mt-12 flex flex-wrap justify-center gap-6 animate-fade-in-delayed">
          <div class="flex items-center space-x-2">
            <div class="w-2 h-2 rounded-full bg-iris-primary"></div>
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Innovation</span>
          </div>
          <div class="flex items-center space-x-2">
            <div class="w-2 h-2 rounded-full bg-iris-primary"></div>
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Rigueur</span>
          </div>
          <div class="flex items-center space-x-2">
            <div class="w-2 h-2 rounded-full bg-iris-primary"></div>
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Technologie</span>
          </div>
          <div class="flex items-center space-x-2">
            <div class="w-2 h-2 rounded-full bg-iris-primary"></div>
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Réussite</span>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

interface Props {
  title: string;
  subtitle: string;
  duration?: number;
}

const props = withDefaults(defineProps<Props>(), {
  duration: 3000,
});

const emit = defineEmits<{
  complete: [];
}>();

const show = ref(true);

onMounted(() => {
  setTimeout(() => {
    show.value = false;
    setTimeout(() => {
      emit('complete');
    }, 500);
  }, props.duration);
});
</script>

<style scoped>
@keyframes scale-in {
  0% {
    transform: scale(0.5);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes slide-up {
  0% {
    transform: translateY(30px);
    opacity: 0;
  }
  100% {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes fade-in-delayed {
  0%, 40% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
}

.animate-scale-in {
  animation: scale-in 0.8s ease-out forwards;
}

.animate-slide-up {
  animation: slide-up 0.8s ease-out 0.3s forwards;
  opacity: 0;
}

.animate-fade-in-delayed {
  animation: fade-in-delayed 2s ease-out forwards;
}

.intro-fade-enter-active,
.intro-fade-leave-active {
  transition: opacity 0.5s ease;
}

.intro-fade-enter-from,
.intro-fade-leave-to {
  opacity: 0;
}
</style>
