export default defineNuxtRouteMiddleware(async (to) => {
  const user = useSupabaseUser()

  // Allow access to login page
  if (to.path === '/admin/login') {
    if (user.value) {
      return navigateTo('/admin')
    }
    return
  }

  // Protect all /admin/* routes
  if (to.path.startsWith('/admin')) {
    if (!user.value) {
      return navigateTo('/admin/login')
    }
  }
})
