<template>
  <div class="min-h-screen flex bg-white dark:bg-gray-900 transition-colors duration-300">
    <div class="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-iris-primary to-yellow-500 relative overflow-hidden">
      <div class="absolute inset-0 flex flex-col items-center justify-center p-12">
        <img
          src="https://images.pexels.com/photos/5676744/pexels-photo-5676744.jpeg?auto=compress&cs=tinysrgb&w=1200"
          alt="Students studying"
          class="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div class="relative z-10 text-center">
          <img
            src="https://res.cloudinary.com/mediaschool/image/upload/v1/LOGO%20MARQUE%20ECOLE/LOGO_SITE_IRIS_MS_240x117_MAI2023_oiznat"
            alt="IRIS Logo"
            class="h-24 object-contain mx-auto mb-8 bg-white px-4 py-2 rounded-lg"
          />
          <h1 class="text-5xl font-bold text-white mb-6">Plateforme d'Examens</h1>
          <p class="text-2xl text-white opacity-90 mb-4">Excellence académique</p>
          <p class="text-lg text-white opacity-80 max-w-md mx-auto">
            Accédez à vos examens en ligne de manière sécurisée et professionnelle
          </p>
        </div>
      </div>
    </div>

    <div class="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
      <div class="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div class="w-full max-w-md">
        <div class="lg:hidden flex justify-center mb-8">
          <img
            src="https://res.cloudinary.com/mediaschool/image/upload/v1/LOGO%20MARQUE%20ECOLE/LOGO_SITE_IRIS_MS_240x117_MAI2023_oiznat"
            alt="IRIS Logo"
            class="h-16 object-contain"
          />
        </div>

        <div class="mb-8">
          <h2 class="text-3xl font-bold text-iris-dark dark:text-white mb-2">Connexion</h2>
          <p class="text-gray-600 dark:text-gray-400">Accédez à votre espace examens</p>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-6">
          <div v-if="errorMessage" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {{ errorMessage }}
          </div>

          <div>
            <label for="email" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email
            </label>
            <input
              id="email"
              v-model="form.email"
              type="email"
              required
              class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-iris-primary focus:border-transparent outline-none transition-smooth bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              placeholder="votre.email@iris.com"
            />
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Mot de passe
            </label>
            <input
              id="password"
              v-model="form.password"
              type="password"
              required
              class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-iris-primary focus:border-transparent outline-none transition-smooth bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              placeholder="••••••••"
            />
          </div>

          <div class="flex items-center">
            <input
              id="remember"
              v-model="form.rememberMe"
              type="checkbox"
              class="w-4 h-4 text-iris-primary border-gray-300 rounded focus:ring-iris-primary"
            />
            <label for="remember" class="ml-2 text-sm text-gray-700 dark:text-gray-300">
              Se souvenir de moi
            </label>
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-iris-primary hover:bg-yellow-500 text-white font-semibold py-3 rounded-lg transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="!loading">Se connecter</span>
            <span v-else>Connexion en cours...</span>
          </button>
        </form>

        <div class="mt-8 p-4 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg">
          <p class="text-sm text-blue-800 dark:text-blue-300 font-medium mb-2">Identifiants de test :</p>
          <p class="text-xs text-blue-700 dark:text-blue-400">Email: <span class="font-mono">etudiant@iris.com</span></p>
          <p class="text-xs text-blue-700 dark:text-blue-400">Mot de passe: <span class="font-mono">password123</span></p>
        </div>

        <div class="mt-6 text-center text-xs text-gray-500 dark:text-gray-400">
          <p>© 2025 IRIS - Tous droits réservés</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import ThemeToggle from '../components/ThemeToggle.vue';

const router = useRouter();
const authStore = useAuthStore();

const form = reactive({
  email: '',
  password: '',
  rememberMe: false,
});

const loading = ref(false);
const errorMessage = ref('');

const handleLogin = async () => {
  loading.value = true;
  errorMessage.value = '';

  try {
    const result = await authStore.login(form.email, form.password, form.rememberMe);

    console.log('Login result:', result);
    console.log('Profile completed:', result.data?.student?.profile_completed);
    console.log('Profile completed type:', typeof result.data?.student?.profile_completed);

    if (result.success) {
      // Check if it's first login (profile not completed)
      // Handle both false and 0 values
      if (!result.data.student.profile_completed) {
        console.log('Redirecting to setup-password (first login)');
        router.push({
          path: '/setup-password',
          query: { email: form.email },
        });
      } else {
        console.log('Redirecting to home');
        router.push('/home');
      }
    } else if (result.requires_password_setup) {
      console.log('Redirecting to setup-password (requires setup)');
      router.push({
        path: '/setup-password',
        query: { email: form.email },
      });
    }
  } catch (error: any) {
    console.error('Login error:', error);
    errorMessage.value = error.response?.data?.message || 'Email ou mot de passe incorrect';
  } finally {
    loading.value = false;
  }
};
</script>
