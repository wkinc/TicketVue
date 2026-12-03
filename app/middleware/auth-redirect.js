// authentication redirect middleware
export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path !== "/" && to.path !== "/login") {
    return;
  }
  try {
    const response = await $fetch("/api/auth/me");
    return navigateTo(
      response.user.role === "admin"
        ? "/admin"
        : response.user.role === "support"
          ? "/support"
          : "/user",
    );
  } catch (error) {
    const statusCode =
      typeof error === "object" && error !== null && "statusCode" in error
        ? error.statusCode
        : undefined;
    const status =
      typeof error === "object" && error !== null && "status" in error
        ? error.status
        : undefined;
    if (statusCode === 401 || status === 401) {
      if (to.path === "/") {
        return navigateTo("/login");
      }
      return;
    }
    throw error;
  }
});
