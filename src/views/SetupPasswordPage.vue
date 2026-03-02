<template>
  <div class="min-h-screen bg-gradient-to-br from-iris-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
    <div class="w-full max-w-md">
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Configurer votre mot de passe
          </h1>
          <p class="text-gray-600 dark:text-gray-300">
            Première connexion - Créez votre mot de passe
          </p>
        </div>

        <div v-if="successMessage" class="mb-6 p-4 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg">
          {{ successMessage }}
        </div>

        <div v-if="errorMessage" class="mb-6 p-4 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg">
          {{ errorMessage }}
        </div>

        <form @submit.prevent="handleSetupPassword" class="space-y-6">
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email
            </label>
            <input
              id="email"
              v-model="email"
              type="email"
              required
              class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-iris-500 focus:border-transparent"
              placeholder="votre.email@example.com"
            />
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nouveau mot de passe
            </label>
            <input
              id="password"
              v-model="password"
              type="password"
              required
              minlength="8"
              class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-iris-500 focus:border-transparent"
              placeholder="Minimum 8 caractères"
            />
          </div>

          <div>
            <label for="passwordConfirmation" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Confirmer le mot de passe
            </label>
            <input
              id="passwordConfirmation"
              v-model="passwordConfirmation"
              type="password"
              required
              minlength="8"
              class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-iris-500 focus:border-transparent"
              placeholder="Confirmez votre mot de passe"
            />
          </div>

          <div class="flex items-center">
            <input
              id="rememberMe"
              v-model="rememberMe"
              type="checkbox"
              class="h-4 w-4 text-iris-500 focus:ring-iris-500 border-gray-300 rounded"
            />
            <label for="rememberMe" class="ml-2 block text-sm text-gray-700 dark:text-gray-300">
              Se souvenir de moi
            </label>
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-iris-500 hover:bg-iris-600 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ loading ? 'Configuration...' : 'Créer mon mot de passe' }}
          </button>
        </form>

        <div class="mt-6 text-center">
          <router-link
            to="/login"
            class="text-sm text-iris-500 hover:text-iris-600 dark:text-iris-400 dark:hover:text-iris-300"
          >
            Retour à la connexion
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const passwordConfirmation = ref('');
const rememberMe = ref(false);
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

onMounted(() => {
  if (route.query.email) {
    email.value = route.query.email as string;
  }
});

const handleSetupPassword = async () => {
  errorMessage.value = '';
  successMessage.value = '';

  if (password.value !== passwordConfirmation.value) {
    errorMessage.value = 'Les mots de passe ne correspondent pas';
    return;
  }

  if (password.value.length < 8) {
    errorMessage.value = 'Le mot de passe doit contenir au moins 8 caractères';
    return;
  }

  loading.value = true;

  try {
    const result = await authStore.setupPassword(
      email.value,
      password.value,
      passwordConfirmation.value,
      rememberMe.value
    );

    if (result.success) {
      successMessage.value = result.message || 'Mot de passe créé avec succès !';
      setTimeout(() => {
        router.push('/exams');
      }, 1500);
    }
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'Une erreur est survenue lors de la configuration du mot de passe';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.bg-iris-50 {
  background-color: #fffbf0;
}

.bg-iris-500 {
  background-color: #f9b104;
}

.hover\:bg-iris-600:hover {
  background-color: #e0a003;
}

.text-iris-500 {
  color: #f9b104;
}

.hover\:text-iris-600:hover {
  color: #e0a003;
}

.text-iris-400 {
  color: #fab92f;
}

.dark .dark\:text-iris-400 {
  color: #fab92f;
}

.dark .dark\:hover\:text-iris-300:hover {
  color: #fbc55a;
}

.focus\:ring-iris-500:focus {
  --tw-ring-color: #f9b104;
}

.dark .dark\:from-gray-900 {
  --tw-gradient-from: #111827;
}

.dark .dark\:to-gray-800 {
  --tw-gradient-to: #1f2937;
}
</style>
