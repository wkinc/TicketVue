<template>
  <div v-loading="loading" class="dashboard-shell">
    <!-- Left panel -->
    <aside class="dashboard-sidebar">
      <NuxtLink
        class="brand"
        :to="
          profile?.role === 'admin'
            ? '/admin'
            : profile?.role === 'support'
              ? '/support'
              : '/user'
        "
      >
        <span class="brand-mark">T</span>
        <span>TicketDesk</span>
      </NuxtLink>

      <div class="workspace-label">WORKSPACE</div>
      <nav class="side-nav" aria-label="Dashboard navigation">
        <button
          v-for="item in navigation"
          :key="item.id"
          class="nav-item"
          :class="{ 'is-active': activeTab === item.id }"
          @click="emit('navigate', item.id)"
        >
          <span class="nav-indicator" />
          {{ item.label }}
          <span
            v-if="item.id === 'tickets' && hasNewTickets"
            class="nav-alert"
            role="status"
          >
            <span class="nav-alert-dot" />
            New
          </span>
        </button>
      </nav>

      <div class="sidebar-bottom">
        <span class="user-avatar">{{
          profile?.name?.slice(0, 1).toUpperCase() || "U"
        }}</span>
        <div class="sidebar-user">
          <strong>{{ profile?.name || "Loading account" }}</strong>
          <span>{{ profile ? roleLabel(profile.role) : "Member" }}</span>
        </div>
        <el-button
          text
          class="logout-button"
          aria-label="Sign out"
          @click="emit('logout')"
          >↗</el-button
        >
      </div>
    </aside>

    <main class="dashboard-main">
      <!-- Header -->
      <header class="dashboard-header">
        <div>
          <div class="eyebrow">
            {{ profile?.role === "admin" ? "ADMIN CONSOLE" : "SUPPORT PORTAL" }}
          </div>
          <h1>{{ pageTitle }}</h1>
        </div>
        <div class="header-actions">
          <!-- Account menu: open the profile tab or sign out. -->
          <el-dropdown
            trigger="click"
            @command="
              (command) =>
                command === 'logout'
                  ? emit('logout')
                  : emit('navigate', 'profile')
            "
          >
            <button
              class="profile-menu-trigger"
              type="button"
              aria-label="Open account menu"
            >
              <span class="user-avatar profile-menu-avatar">{{
                profile?.name?.slice(0, 1).toUpperCase() || "U"
              }}</span>
              <span class="profile-menu-details">
                <strong class="profile-menu-name">{{ profile?.name }}</strong>
                <small>{{
                  profile ? roleLabel(profile.role) : "Member"
                }}</small>
              </span>
              <span class="profile-menu-chevron" aria-hidden="true">⌄</span>
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile"
                  >My profile</el-dropdown-item
                >
                <el-dropdown-item command="logout">Sign out</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <!-- Main slot -->
      <slot />
    </main>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";

const props = defineProps({
  loading: Boolean,
  profile: { type: Object, default: null },
  navigation: { type: Array, default: () => [] },
  activeTab: { type: String, default: "overview" },
  hasNewTickets: Boolean,
});

const emit = defineEmits(["navigate", "logout"]);

const pageTitle = computed(
  () =>
    ({
      overview: "Overview",
      tickets: "Tickets",
      users: "User management",
      profile: "My profile",
    })[props.activeTab] || "Overview",
);

function roleLabel(role) {
  return role === "admin"
    ? "Administrator"
    : role === "support"
      ? "Support"
      : "Member";
}

</script>
