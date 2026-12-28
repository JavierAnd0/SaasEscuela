import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ALL_MODULES } from '../../../shared/constants/modules';

/**
 * Store de autenticación.
 *
 * Persiste en localStorage el token de sesión (opaco), el perfil del usuario y
 * los módulos habilitados de su colegio. El token real se valida siempre contra
 * el backend (`GET /auth/me` en el arranque, y en cada request vía interceptor).
 */
const useAuthStore = create(
  persist(
    (set) => ({
      user:    null,          // { id, email, firstName, lastName, role, schoolId }
      token:   null,          // token de sesión para el header Authorization
      modules: ALL_MODULES,   // módulos habilitados del colegio del usuario
      siee:    null,          // escala SIEE del colegio (staff); null hasta que carga
      loading: true,

      setSession: ({ token, user, modules }) =>
        set({ token, user, modules: modules ?? ALL_MODULES, siee: null, loading: false }),
      setUser: (user, modules) =>
        set((s) => ({ user, modules: modules ?? s.modules, loading: false })),
      clearSession: () =>
        set({ user: null, token: null, modules: ALL_MODULES, siee: null, loading: false }),
      setSiee: (siee) => set({ siee }),
      setLoading: (v) => set({ loading: v }),
    }),
    {
      name: 'saascolegio-auth',
      partialize: (state) => ({ user: state.user, token: state.token, modules: state.modules }),
    }
  )
);

export default useAuthStore;
