<!-- ticket create and edit dialog -->
<template>
  <el-dialog
    :model-value="visible"
    :title="editing ? 'Edit ticket' : 'Create a ticket'"
    width="560px"
    class="ticket-dialog"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
  >
    <el-form label-position="top" @submit.prevent="emit('save')">
      <el-form-item label="Title" required>
        <el-input
          v-model="ticket.title"
          maxlength="255"
          show-word-limit
          placeholder="What do you need help with?"
          :readonly="editing && role === 'support'"
        />
      </el-form-item>
      <el-form-item label="Description" :required="!editing">
        <el-input
          v-model="ticket.description"
          type="textarea"
          :rows="4"
          placeholder="Add details that will help us resolve this request"
          :readonly="editing && role === 'support'"
        />
      </el-form-item>
      <div class="form-two-columns">
        <el-form-item label="Category">
          <el-input
            v-model="ticket.category"
            maxlength="100"
            placeholder="e.g. Account access"
          />
        </el-form-item>
        <el-form-item label="Priority">
          <el-select v-model="ticket.priority" class="full-width">
            <el-option
              v-for="value in priorities"
              :key="value"
              :label="value"
              :value="value"
            />
          </el-select>
        </el-form-item>
      </div>
      <div class="form-two-columns">
        <el-form-item label="Status">
          <el-select v-model="ticket.status" class="full-width">
            <el-option
              v-for="value in statuses"
              :key="value"
              :label="value"
              :value="value"
            />
          </el-select>
        </el-form-item>
        <el-form-item v-if="role !== 'user'" label="Assigned to">
          <el-select v-model="ticket.assigned_to" class="full-width">
            <el-option label="Unassigned" value="" />
            <el-option
              v-for="assignee in assignableUsers"
              :key="assignee.id"
              :label="assignee.name"
              :value="String(assignee.id)"
            />
            <el-option
              v-if="
                editing &&
                ticket.assigned_to &&
                !assignableUsers.some(
                  (assignee) => String(assignee.id) === ticket.assigned_to,
                )
              "
              :label="`Existing assignment: ${editingAssigneeName || ticket.assigned_to}`"
              :value="ticket.assigned_to"
              :disabled="role === 'support'"
            />
          </el-select>
        </el-form-item>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="emit('update:visible', false)">Cancel</el-button>
      <el-button
        type="primary"
        :loading="saving"
        :disabled="
          !ticket.title.trim() || (!editing && !ticket.description.trim())
        "
        @click="emit('save')"
      >
        {{ editing ? "Save changes" : "Create ticket" }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
defineProps({
  visible: Boolean,
  ticket: { type: Object, required: true },
  editing: Boolean,
  role: { type: String, default: "user" },
  assignableUsers: { type: Array, default: () => [] },
  editingAssigneeName: { type: String, default: "" },
  saving: Boolean,
});

const emit = defineEmits(["update:visible", "save"]);
const priorities = ["Low", "Medium", "High", "Urgent"];
const statuses = ["Open", "In Progress", "Resolved", "Closed"];
</script>
