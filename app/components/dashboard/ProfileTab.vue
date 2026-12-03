<!-- dashboard profile tab -->
<template>
  <section class="page-content profile-grid">
    <section class="content-card profile-card">
      <span class="user-avatar profile-avatar">{{ profile?.name?.slice(0, 1).toUpperCase() }}</span>
      <div>
        <div class="eyebrow">ACCOUNT</div>
        <h2>{{ profile?.name }}</h2>
        <p>{{ profile?.email }}</p>
        <el-tag :type="profile?.role === 'admin' ? 'primary' : profile?.role === 'support' ? 'success' : 'info'" effect="light" round>
          {{ profile ? roleLabel(profile.role) : "Member" }}
        </el-tag>
      </div>
    </section>

    <section class="content-card profile-edit-card">
      <div class="section-heading">
        <div>
          <h2>Update account</h2>
          <p>Verify your current password to change your email or password.</p>
        </div>
      </div>
      <el-form label-position="top" @submit.prevent="emit('save', { ...form })">
        <el-form-item label="Email">
          <el-input v-model="form.email" type="email" autocomplete="email" />
        </el-form-item>
        <el-form-item label="Current password" required>
          <el-input
            v-model="form.currentPassword"
            type="password"
            show-password
            autocomplete="current-password"
          />
        </el-form-item>
        <el-form-item label="New password">
          <el-input
            v-model="form.newPassword"
            type="password"
            show-password
            autocomplete="new-password"
            placeholder="Leave blank to keep your current password"
          />
        </el-form-item>
        <el-form-item label="Confirm new password">
          <el-input
            v-model="form.confirmPassword"
            type="password"
            show-password
            autocomplete="new-password"
          />
        </el-form-item>
        <el-button type="primary" :loading="savingProfile" @click="emit('save', { ...form })">
          Save changes
        </el-button>
      </el-form>
    </section>

    <section v-if="profile?.role === 'admin'" class="content-card profile-summary">
      <div class="eyebrow">WORKSPACE</div>
      <strong>{{ users.length }}</strong>
      <span>registered users</span>
      <el-button text type="primary" @click="emit('navigate-users')">Manage users →</el-button>
    </section>
  </section>
</template>

<script setup>
defineProps({
  profile: { type: Object, default: null },
  users: { type: Array, default: () => [] },
  form: { type: Object, required: true },
  savingProfile: Boolean,
});

const emit = defineEmits(["save", "navigate-users"]);

function roleLabel(role) {
  return role === "admin"
    ? "Administrator"
    : role === "support"
      ? "Support"
      : "Member";
}
</script>
