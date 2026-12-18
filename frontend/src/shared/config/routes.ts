export const routes = {
  home: '/',
  login: '/login',
  register: '/register',
  analyze: '/analyze',
  library: '/library',
  libraryPrint: (id: string) => `/library/${id}/print`,
} as const;
