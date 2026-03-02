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
            <h1 class="text-2xl font-bold text-iris-dark dark:text-white">Mon Profil</h1>
          </div>
          <div class="flex items-center space-x-4">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div v-if="successMessage" class="mb-6 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 px-4 py-3 rounded-lg">
        {{ successMessage }}
      </div>

      <div v-if="errorMessage" class="mb-6 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg">
        {{ errorMessage }}
      </div>

      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden mb-6 transition-colors duration-300">
        <div class="bg-gradient-to-r from-iris-primary to-yellow-500 h-32"></div>
        <div class="relative px-8 pb-8">
          <div class="flex items-end -mt-16 mb-6">
            <div class="w-32 h-32 rounded-full bg-white dark:bg-gray-800 border-4 border-white dark:border-gray-800 flex items-center justify-center shadow-lg">
              <span class="text-4xl font-bold text-iris-primary">
                {{ authStore.user?.full_name?.charAt(0) || 'U' }}
              </span>
            </div>
            <div class="ml-6 mb-4">
              <h2 class="text-2xl font-bold text-iris-dark dark:text-white">{{ authStore.user?.full_name }}</h2>
              <p class="text-gray-600 dark:text-gray-400">{{ authStore.user?.email }}</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <p class="text-sm text-gray-600 dark:text-gray-400">Rôle</p>
              <p class="text-lg font-semibold text-iris-dark dark:text-white capitalize">{{ authStore.user?.role }}</p>
            </div>
            <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <p class="text-sm text-gray-600 dark:text-gray-400">Promotion</p>
              <p class="text-lg font-semibold text-iris-dark dark:text-white">{{ profileData.promotion || 'Non définie' }}</p>
            </div>
            <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <p class="text-sm text-gray-600 dark:text-gray-400">Département</p>
              <p class="text-lg font-semibold text-iris-dark dark:text-white">{{ profileData.department || 'Non défini' }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 mb-6 transition-colors duration-300">
        <h3 class="text-xl font-bold text-iris-dark dark:text-white mb-6">Informations personnelles</h3>
        <form @submit.prevent="updateProfile" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label for="full_name" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom complet
              </label>
              <input
                id="full_name"
                v-model="profileData.full_name"
                type="text"
                required
                class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-iris-primary focus:border-transparent outline-none transition-smooth bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Jean Dupont"
              />
            </div>

            <div>
              <label for="email" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email
              </label>
              <input
                id="email"
                v-model="profileData.email"
                type="email"
                required
                class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-iris-primary focus:border-transparent outline-none transition-smooth bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="jean.dupont@iris.com"
              />
            </div>

            <div>
              <label for="promotion" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Promotion
              </label>
              <input
                id="promotion"
                v-model="profileData.promotion"
                type="text"
                class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-iris-primary focus:border-transparent outline-none transition-smooth bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Bac+3 Digital"
              />
            </div>

            <div>
              <label for="department" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Département
              </label>
              <input
                id="department"
                v-model="profileData.department"
                type="text"
                class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-iris-primary focus:border-transparent outline-none transition-smooth bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Design & Digital"
              />
            </div>
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-iris-primary hover:bg-yellow-500 text-white font-semibold py-3 rounded-lg transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="!loading">Enregistrer les modifications</span>
            <span v-else>Enregistrement...</span>
          </button>
        </form>
      </div>

      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 transition-colors duration-300">
        <h3 class="text-xl font-bold text-iris-dark dark:text-white mb-6">Changer le mot de passe</h3>
        <form @submit.prevent="changePassword" class="space-y-6">
          <div>
            <label for="current_password" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Mot de passe actuel
            </label>
            <input
              id="current_password"
              v-model="passwordData.current_password"
              type="password"
              required
              class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-iris-primary focus:border-transparent outline-none transition-smooth bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label for="new_password" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nouveau mot de passe
            </label>
            <input
              id="new_password"
              v-model="passwordData.new_password"
              type="password"
              required
              minlength="8"
              class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-iris-primary focus:border-transparent outline-none transition-smooth bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="••••••••"
            />
            <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Au moins 8 caractères</p>
          </div>

          <div>
            <label for="confirm_password" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Confirmer le mot de passe
            </label>
            <input
              id="confirm_password"
              v-model="passwordData.confirm_password"
              type="password"
              required
              class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-iris-primary focus:border-transparent outline-none transition-smooth bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-gray-800 dark:bg-gray-700 hover:bg-gray-900 dark:hover:bg-gray-600 text-white font-semibold py-3 rounded-lg transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="!loading">Changer le mot de passe</span>
            <span v-else>Modification...</span>
          </button>
        </form>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import ThemeToggle from '../components/ThemeToggle.vue';

const router = useRouter();
const authStore = useAuthStore();

const loading = ref(false);
const successMessage = ref('');
const errorMessage = ref('');

const profileData = reactive({
  full_name: '',
  email: '',
  promotion: '',
  department: '',
});

const passwordData = reactive({
  current_password: '',
  new_password: '',
  confirm_password: '',
});

const updateProfile = async () => {
  loading.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  try {
    await new Promise(resolve => setTimeout(resolve, 500));

    if (authStore.user) {
      authStore.user.full_name = profileData.full_name;
      authStore.user.email = profileData.email;
    }

    successMessage.value = 'Profil mis à jour avec succès!';

    setTimeout(() => {
      successMessage.value = '';
    }, 3000);
  } catch (error) {
    errorMessage.value = 'Erreur lors de la mise à jour du profil';
  } finally {
    loading.value = false;
  }
};

const changePassword = async () => {
  loading.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  if (passwordData.new_password !== passwordData.confirm_password) {
    errorMessage.value = 'Les mots de passe ne correspondent pas';
    loading.value = false;
    return;
  }

  if (passwordData.new_password.length < 8) {
    errorMessage.value = 'Le mot de passe doit contenir au moins 8 caractères';
    loading.value = false;
    return;
  }

  try {
    const result = await authStore.changePassword(
      passwordData.current_password,
      passwordData.new_password,
      passwordData.confirm_password
    );

    if (result.success) {
      successMessage.value = result.message || 'Mot de passe changé avec succès!';

      passwordData.current_password = '';
      passwordData.new_password = '';
      passwordData.confirm_password = '';

      setTimeout(() => {
        successMessage.value = '';
      }, 3000);
    }
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'Erreur lors du changement de mot de passe. Vérifiez votre mot de passe actuel.';
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  if (authStore.user) {
    profileData.full_name = authStore.user.full_name || '';
    profileData.email = authStore.user.email || '';
    profileData.promotion = 'Bac+3 Digital';
    profileData.department = 'Design & Management';
  }
});
</script>
