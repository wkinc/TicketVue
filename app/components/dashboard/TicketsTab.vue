<!-- dashboard tickets tab -->
<template>
  <section class="page-content ticket-page-content">
    <section class="content-card">
      <div class="section-heading tickets-heading">
        <div>
          <h2>All tickets <span class="heading-count">{{ tickets.length }}</span></h2>
          <p>{{ role === "user" ? "Manage your support requests" : "Manage requests across your workspace" }}</p>
        </div>
        <div class="ticket-actions">
          <el-popconfirm
            v-if="role === 'admin'"
            title="Delete all selected tickets?"
            confirm-button-type="danger"
            @confirm="deleteSelected"
          >
            <template #reference>
              <el-button
                type="danger"
                :disabled="selectedTickets.length === 0"
                :loading="deletingSelected"
              >
                Delete selected
              </el-button>
            </template>
          </el-popconfirm>
          <el-button type="primary" @click="emit('create-ticket')">＋ Create ticket</el-button>
        </div>
      </div>

      <div class="ticket-filters">
        <el-select v-model="ticketStatusFilter" clearable placeholder="All statuses" class="filter-select">
          <el-option v-for="status in ticketStatuses" :key="status" :label="status" :value="status" />
        </el-select>
        <el-select v-model="ticketPriorityFilter" clearable placeholder="All priorities" class="filter-select">
          <el-option v-for="priority in ticketPriorities" :key="priority" :label="priority" :value="priority" />
        </el-select>
        <el-input v-model="ticketSearch" clearable placeholder="Search tickets..." class="search-input">
          <template #prefix><span class="search-mark">⌕</span></template>
        </el-input>
      </div>

      <div class="table-wrap">
        <el-table
          ref="tableRef"
          :data="visibleTickets"
          row-key="id"
          @selection-change="selectedTickets = $event"
        >
          <el-table-column v-if="role === 'admin'" type="selection" width="48" reserve-selection />
          <el-table-column label="Ticket" min-width="240">
            <template #default="{ row }">
              <div class="ticket-title-cell">
                <strong>{{ row.title }}</strong>
                <span>{{ row.ticket_number || `#${row.id}` }} · {{ row.category || "General" }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="requester" label="Requester" min-width="180" />
          <el-table-column label="Assigned to" min-width="160">
            <template #default="{ row }">{{ row.assignee_name || "Unassigned" }}</template>
          </el-table-column>
          <el-table-column label="Priority" width="120">
            <template #default="{ row }">
              <span :class="['priority-dot', `priority-${row.priority.toLowerCase()}`]">{{ row.priority }}</span>
            </template>
          </el-table-column>
          <el-table-column label="Status" width="145">
            <template #default="{ row }">
              <el-tag :type="statusType(row.status)" effect="light" round>{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="Updated" width="115">
            <template #default="{ row }">{{ formatDate(row.updated_at) }}</template>
          </el-table-column>
          <el-table-column v-if="role !== 'user'" label="Actions" width="140" fixed="right">
            <template #default="{ row }">
              <div class="row-actions">
                <el-button text type="primary" @click="emit('edit-ticket', row)">Edit</el-button>
                <el-popconfirm
                  v-if="role === 'admin'"
                  title="Delete this ticket?"
                  @confirm="emit('delete-ticket', row)"
                >
                  <template #reference><el-button text type="danger">Delete</el-button></template>
                </el-popconfirm>
              </div>
            </template>
          </el-table-column>
          <template #empty>
            <el-empty :description="ticketSearch ? 'No matching tickets' : 'No tickets yet'" />
          </template>
        </el-table>
      </div>
    </section>
  </section>
</template>

<script setup>
import { computed, ref } from "vue";

const props = defineProps({
  tickets: { type: Array, default: () => [] },
  role: { type: String, default: "user" },
  formatDate: { type: Function, required: true },
  statusType: { type: Function, required: true },
  deletingSelected: Boolean,
});

const emit = defineEmits([
  "create-ticket",
  "edit-ticket",
  "delete-ticket",
  "delete-selected",
]);
const tableRef = ref(null);
const selectedTickets = ref([]);
const ticketSearch = ref("");
const ticketStatusFilter = ref("");
const ticketPriorityFilter = ref("");
const ticketStatuses = ["Open", "In Progress", "Resolved", "Closed"];
const ticketPriorities = ["Low", "Medium", "High", "Urgent"];

const visibleTickets = computed(() => {
  const query = ticketSearch.value.trim().toLowerCase();
  return props.tickets.filter((ticket) => {
    const matchesQuery =
      !query ||
      [
        ticket.ticket_number,
        ticket.title,
        ticket.category,
        ticket.status,
        ticket.priority,
        ticket.requester,
        ticket.assignee_name,
      ].some((value) => String(value || "").toLowerCase().includes(query));

    return (
      matchesQuery &&
      (!ticketStatusFilter.value || ticket.status === ticketStatusFilter.value) &&
      (!ticketPriorityFilter.value || ticket.priority === ticketPriorityFilter.value)
    );
  });
});

function deleteSelected() {
  if (!selectedTickets.value.length) return;
  emit("delete-selected", [...selectedTickets.value]);
  tableRef.value?.clearSelection();
  selectedTickets.value = [];
}
</script>
