<!-- admin users tab -->
<template>
  <section class="page-content">
    <section class="content-card">
      <div class="section-heading tickets-heading">
        <div>
          <h2>
            Users <span class="heading-count">{{ users.length }}</span>
          </h2>
          <p>People with access to the support workspace</p>
        </div>
        <div class="table-tools user-management-tools">
          <el-input
            v-model="userSearch"
            clearable
            placeholder="Search users..."
            class="search-input"
          >
            <template #prefix><span class="search-mark">⌕</span></template>
          </el-input>
          <el-button type="primary" @click="emit('add-account')"
            >+ Add account</el-button
          >
        </div>
      </div>

      <div class="table-wrap">
        <el-table :data="visibleUsers" row-key="id">
          <el-table-column label="Name" min-width="220">
            <template #default="{ row }">
              <div class="user-name-cell">
                <span class="user-avatar small-avatar">{{
                  row.name.slice(0, 1).toUpperCase()
                }}</span>
                <strong>{{ row.name }}</strong>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="email" label="Email" min-width="240" />
          <el-table-column label="Role" width="150">
            <template #default="{ row }">
              <el-tag
                :type="
                  row.role === 'admin'
                    ? 'primary'
                    : row.role === 'support'
                      ? 'success'
                      : 'info'
                "
                effect="light"
                round
              >
                {{ roleLabel(row.role) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="Actions" width="115" fixed="right">
            <template #default="{ row }">
              <el-popconfirm
                v-if="String(row.id) !== String(profile?.id)"
                title="Delete this account?"
                @confirm="emit('delete-user', row)"
              >
                <template #reference
                  ><el-button text type="danger">Delete</el-button></template
                >
              </el-popconfirm>
              <span v-else class="current-account-label">You</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </section>
  </section>
</template>

<script setup>
import { computed, ref } from "vue";

const props = defineProps({
  users: { type: Array, default: () => [] },
  profile: { type: Object, default: null },
});
const emit = defineEmits(["add-account", "delete-user"]);
const userSearch = ref("");

const visibleUsers = computed(() => {
  const query = userSearch.value.trim().toLowerCase();
  if (!query) return props.users;
  return props.users.filter((user) =>
    `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(query),
  );
});

function roleLabel(role) {
  return role === "admin"
    ? "Administrator"
    : role === "support"
      ? "Support"
      : "Member";
}
</script>
