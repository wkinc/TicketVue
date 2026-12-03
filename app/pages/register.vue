<!-- registration page -->
<template>
  <div class="auth-container">
    <el-card class="auth-card">
      <h2>Create Account</h2>
      <p class="subtitle">Register for a new account</p>

      <el-form @submit.prevent="register">
        <el-form-item label="Full Name">
          <el-input v-model="form.name" placeholder="Enter your name" />
        </el-form-item>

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
            placeholder="Enter password"
          />
        </el-form-item>

        <el-form-item label="Confirm Password">
          <el-input
            v-model="form.confirmPassword"
            type="password"
            show-password
            placeholder="Confirm password"
          />
        </el-form-item>

        <el-button
          type="primary"
          native-type="submit"
          :loading="loading"
          class="submit-button"
        >
          Register
        </el-button>
      </el-form>

      <p class="footer-text">
        Already have an account?
        <NuxtLink to="/login">Sign In</NuxtLink>
      </p>
    </el-card>
  </div>
</template>

<script setup>
import { reactive, ref } from "vue";

const router = useRouter();
const loading = ref(false);

const form = reactive({
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
});

const register = async () => {
  if (form.password !== form.confirmPassword) {
    ElMessage.error("Passwords do not match");
    return;
  }

  loading.value = true;

  try {
    await $fetch("/api/auth/register", {
      method: "POST",
      body: {
        name: form.name,
        email: form.email,
        password: form.password,
      },
    });

    ElMessage.success("Registration successful!");
    router.push("/login");
  } catch (error) {
    ElMessage.error(error.data?.statusMessage || "Registration failed");
  } finally {
    loading.value = false;
  }
};
</script>
