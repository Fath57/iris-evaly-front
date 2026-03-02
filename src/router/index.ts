import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import LoginPage from '../views/LoginPage.vue';
import SetupPasswordPage from '../views/SetupPasswordPage.vue';
import HomePage from '../views/HomePage.vue';
import ExamsPage from '../views/ExamsPage.vue';
import ExamTakingPage from '../views/ExamTakingPage.vue';
import ResultsPage from '../views/ResultsPage.vue';
import ProfilePage from '../views/ProfilePage.vue';
import ProgressPage from '../views/ProgressPage.vue';

const routes = [
  {
    path: '/',
    redirect: '/login',
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginPage,
    meta: { requiresGuest: true },
  },
  {
    path: '/setup-password',
    name: 'SetupPassword',
    component: SetupPasswordPage,
    meta: { requiresGuest: true },
  },
  {
    path: '/home',
    name: 'Home',
    component: HomePage,
    meta: { requiresAuth: true },
  },
  {
    path: '/exams',
    name: 'Exams',
    component: ExamsPage,
    meta: { requiresAuth: true },
  },
  {
    path: '/profile',
    name: 'Profile',
    component: ProfilePage,
    meta: { requiresAuth: true },
  },
  {
    path: '/progress',
    name: 'Progress',
    component: ProgressPage,
    meta: { requiresAuth: true },
  },
  {
    path: '/exam/:studentExamId',
    name: 'ExamTaking',
    component: ExamTakingPage,
    meta: { requiresAuth: true },
  },
  {
    path: '/results/:studentExamId',
    name: 'Results',
    component: ResultsPage,
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore();

  // Allow access to setup-password if user is authenticated but profile not completed
  if (to.path === '/setup-password' && authStore.isAuthenticated && !authStore.user?.profile_completed) {
    next();
    return;
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login');
  } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next('/home');
  } else {
    if (authStore.isAuthenticated) {
      authStore.updateActivity();
    }
    next();
  }
});

export default router;
