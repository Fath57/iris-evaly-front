import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authService, type Student } from '../services';

export type User = Student;

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem('auth_token'));
  const sessionTimeout = ref<number>(30 * 60 * 1000);
  const lastActivity = ref<number>(Date.now());
  const failedAttempts = ref<number>(0);

  const isAuthenticated = computed(() => !!user.value && !!token.value);

  let sessionTimer: number | null = null;

  const updateActivity = () => {
    lastActivity.value = Date.now();
    resetSessionTimer();
  };

  const resetSessionTimer = () => {
    if (sessionTimer) {
      clearTimeout(sessionTimer);
    }
    sessionTimer = window.setTimeout(() => {
      logout();
    }, sessionTimeout.value);
  };

  const login = async (email: string, password: string, rememberMe: boolean = false) => {
    try {
      const response = await authService.login({ email, password });

      console.log('Auth service response:', response);
      console.log('Student data:', response.data?.student);
      console.log('Profile completed from API:', response.data?.student?.profile_completed);

      if (response.success && response.data) {
        user.value = response.data.student;
        token.value = response.data.token;

        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('auth_token', response.data.token);
        storage.setItem('user', JSON.stringify(response.data.student));

        failedAttempts.value = 0;
        resetSessionTimer();

        console.log('Profile completed from API:', response.data.student.profile_completed);

        // Return the original API structure
        return response;
      }

      failedAttempts.value++;
      throw new Error('Login failed');
    } catch (error: any) {
      failedAttempts.value++;

      if (error.response?.data?.requires_password_setup) {
        return {
          success: false,
          requires_password_setup: true,
          message: error.response.data.message,
          email: email,
        };
      }

      throw error;
    }
  };

  const setupPassword = async (email: string, password: string, passwordConfirmation: string, rememberMe: boolean = false) => {
    try {
      const response = await authService.setupPassword({
        email,
        password,
        password_confirmation: passwordConfirmation,
      });

      if (response.success && response.data) {
        user.value = response.data.student;
        token.value = response.data.token;

        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('auth_token', response.data.token);
        storage.setItem('user', JSON.stringify(response.data.student));

        failedAttempts.value = 0;
        resetSessionTimer();

        return { success: true, student: response.data.student, message: response.message };
      }

      throw new Error('Setup password failed');
    } catch (error) {
      throw error;
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string, newPasswordConfirmation: string) => {
    try {
      const response = await authService.changePassword({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: newPasswordConfirmation,
      });

      return { success: response.success, message: response.message };
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      if (token.value) {
        await authService.logout();
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      user.value = null;
      token.value = null;
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      sessionStorage.removeItem('auth_token');
      sessionStorage.removeItem('user');

      if (sessionTimer) {
        clearTimeout(sessionTimer);
        sessionTimer = null;
      }
    }
  };

  const restoreSession = () => {
    const storedToken = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
    const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user');

    if (storedToken && storedUser) {
      token.value = storedToken;
      user.value = JSON.parse(storedUser);
      resetSessionTimer();
      return true;
    }

    return false;
  };

  return {
    user,
    token,
    isAuthenticated,
    login,
    setupPassword,
    changePassword,
    logout,
    restoreSession,
    updateActivity,
  };
});
