<!-- login page -->
<template>
  <div class="auth-container">
    <el-card class="auth-card">
      <h2>Welcome Back</h2>
      <p class="subtitle">Sign in to your account</p>

      <el-form @submit.prevent="login">
        <el-form-item label="Email">
          <el-input
            v-model="form.email"
            type="email"
            placeholder="Enter your email"
          />
        </el-form-item>

        <el-form-item label="Password">
          <el-input
            v-model="form.password"
            type="password"
            show-password
            placeholder="Enter your password"
          />
        </el-form-item>

        <el-button
          type="primary"
          native-type="submit"
          :loading="loading"
          class="submit-button"
        >
          Sign In
        </el-button>
      </el-form>

      <p class="footer-text">
        Don't have an account?
        <NuxtLink to="/register">Register</NuxtLink>
      </p>
    </el-card>
  </div>
</template>

<script setup>
import { reactive, ref } from "vue";

definePageMeta({
  middleware: "auth-redirect",
});

const router = useRouter();

const loading = ref(false);

const form = reactive({
  email: "",
  password: "",
});

const login = async () => {
  loading.value = true;

  try {
    const response = await $fetch("/api/auth/login", {
      method: "POST",
      body: form,
    });

    ElMessage.success("Login successful!");

    router.push(
      response.user.role === "admin"
        ? "/admin"
        : response.user.role === "support"
          ? "/support"
          : "/user",
    );
  } catch (error) {
    ElMessage.error(error.data?.statusMessage || "Login failed");
  } finally {
    loading.value = false;
  }
};
</script>
