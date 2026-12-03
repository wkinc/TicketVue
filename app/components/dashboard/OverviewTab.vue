<!-- dashboard overview tab -->
<template>
  <section class="page-content">
    <div class="welcome-card">
      <div>
        <div class="eyebrow light-eyebrow">YOUR SUPPORT SPACE</div>
        <h2>Hello, {{ profile?.name?.split(" ")[0] || "there" }}</h2>
        <p>Keep track of requests and get the help you need.</p>
      </div>
      <el-button plain @click="emit('navigate', 'tickets')">
        View tickets <span class="button-arrow">→</span>
      </el-button>
    </div>

    <div class="stat-grid">
      <article class="stat-card">
        <span class="stat-label">Total tickets</span>
        <strong>{{ ticketStats.total }}</strong>
        <span class="stat-note">In your workspace</span>
      </article>
      <article class="stat-card">
        <span class="stat-label">Open</span>
        <strong>{{ ticketStats.open }}</strong>
        <span class="stat-note">Awaiting attention</span>
      </article>
      <article class="stat-card">
        <span class="stat-label">In progress</span>
        <strong>{{ ticketStats.progress }}</strong>
        <span class="stat-note">Being worked on</span>
      </article>
      <article class="stat-card">
        <span class="stat-label">Resolved</span>
        <strong>{{ ticketStats.resolved }}</strong>
        <span class="stat-note">Completed requests</span>
      </article>
    </div>

    <section class="content-card">
      <div class="section-heading">
        <div>
          <h2>Recent tickets</h2>
          <p>Your latest support requests</p>
        </div>
        <el-button text type="primary" @click="emit('navigate', 'tickets')">See all →</el-button>
      </div>
      <div v-if="tickets.length" class="table-wrap">
        <el-table :data="tickets.slice(0, 5)" row-key="id">
          <el-table-column label="Ticket" min-width="250">
            <template #default="{ row }">
              <div class="ticket-title-cell">
                <strong>{{ row.title }}</strong>
                <span>{{ row.ticket_number || `#${row.id}` }} · {{ row.category || "General" }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="requester" label="Requester" min-width="180" />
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
          <el-table-column label="Created" width="115">
            <template #default="{ row }">{{ formatDate(row.created_at) }}</template>
          </el-table-column>
        </el-table>
      </div>
      <el-empty v-else description="No tickets yet. Create one to get started." />
    </section>
  </section>
</template>

<script setup>
defineProps({
  profile: { type: Object, default: null },
  tickets: { type: Array, default: () => [] },
  ticketStats: { type: Object, required: true },
  formatDate: { type: Function, required: true },
  statusType: { type: Function, required: true },
});

const emit = defineEmits(["navigate"]);
</script>
