<!-- admin user account dialog -->
<template>
  <el-dialog
    :model-value="visible"
    title="Add account"
    width="480px"
    class="ticket-dialog"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
  >
    <el-form label-position="top" @submit.prevent="emit('save')">
      <el-form-item label="Name" required>
        <el-input v-model="form.name" autocomplete="name" />
      </el-form-item>
      <el-form-item label="Email" required>
        <el-input v-model="form.email" type="email" autocomplete="email" />
      </el-form-item>
      <el-form-item label="Temporary password" required>
        <el-input v-model="form.password" type="password" show-password autocomplete="new-password" />
      </el-form-item>
      <el-form-item label="Role">
        <el-select v-model="form.role" class="full-width">
          <el-option label="Member" value="user" />
          <el-option label="Support" value="support" />
          <el-option label="Administrator" value="admin" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="emit('update:visible', false)">Cancel</el-button>
      <el-button type="primary" :loading="saving" @click="emit('save')">Create account</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
defineProps({
  visible: Boolean,
  form: { type: Object, required: true },
  saving: Boolean,
});

const emit = defineEmits(["update:visible", "save"]);
</script>
