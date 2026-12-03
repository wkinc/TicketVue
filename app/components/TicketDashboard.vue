<!-- dashboard state and orchestration -->
<template>
  <NuxtLayout
    name="dashboard"
    :loading="loading"
    :profile="profile"
    :navigation="navigation"
    :active-tab="activeTab"
    :has-new-tickets="hasNewTickets"
    @navigate="handleNavigate"
    @logout="logout"
  >
    <DashboardMainSlot
      :active-tab="activeTab"
      :profile="profile"
      :tickets="tickets"
      :ticket-stats="ticketStats"
      :users="users"
      :form="profileForm"
      :role="profile?.role || 'user'"
      :saving-profile="savingProfile"
      :deleting-selected="deletingSelected"
      :format-date="formatDate"
      :status-type="statusType"
      @navigate="handleNavigate"
      @create-ticket="openCreateDialog"
      @edit-ticket="openEditDialog"
      @delete-ticket="deleteTicket"
      @delete-selected="deleteSelectedTickets"
      @add-account="openUserDialog"
      @delete-user="deleteUser"
      @save="updateProfile"
      @navigate-users="handleNavigate('users')"
    />

    <TicketEditorDialog
      v-model:visible="dialogOpen"
      :ticket="ticketForm"
      :editing="editingId !== null"
      :role="profile?.role || 'user'"
      :assignable-users="assignableUsers"
      :editing-assignee-name="editingAssigneeName"
      :saving="saving"
      @save="saveTicket"
    />
    <UserAccountDialog
      v-model:visible="userDialogOpen"
      :form="userForm"
      :saving="savingUser"
      @save="createUser"
    />
  </NuxtLayout>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref } from "vue";
import DashboardMainSlot from "./dashboard/MainSlot.vue";
import TicketEditorDialog from "./dashboard/TicketEditorDialog.vue";
import UserAccountDialog from "./dashboard/UserAccountDialog.vue";

const props = defineProps({
  expectedRole: { type: String, required: true },
});
const router = useRouter();
const activeTab = ref("overview");
const profile = ref(null);
const tickets = ref([]);
const users = ref([]);
const hasNewTickets = ref(false);
const loading = ref(true);
const saving = ref(false);
const deletingSelected = ref(false);
const savingUser = ref(false);
const savingProfile = ref(false);
const dialogOpen = ref(false);
const userDialogOpen = ref(false);
const editingId = ref(null);
const editingAssigneeName = ref("");
const refreshingTickets = ref(false);
let ticketRefreshTimer;
let knownTicketIds = new Set();
let hasTicketSnapshot = false;
let ticketRefreshErrorShown = false;

const userForm = reactive({
  name: "",
  email: "",
  password: "",
  role: "user",
});

const profileForm = reactive({
  email: "",
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
});

const blankTicket = () => ({
  title: "",
  description: "",
  category: "",
  priority: "Medium",
  status: "Open",
  assigned_to: "",
});

const ticketForm = reactive(blankTicket());
const ticketStatuses = ["Open", "In Progress", "Resolved", "Closed"];
const ticketPriorities = ["Low", "Medium", "High", "Urgent"];

const assignableUsers = computed(() => {
  if (profile.value?.role === "admin") {
    return users.value.filter((user) => user.role === "support");
  }
  return profile.value?.role === "support" && profile.value
    ? [profile.value]
    : [];
});

const navigation = computed(() => [
  { id: "overview", label: "Overview" },
  { id: "tickets", label: "Tickets" },
  ...(profile.value?.role === "admin"
    ? [{ id: "users", label: "Users" }]
    : []),
  { id: "profile", label: "My profile" },
]);

const ticketStats = computed(() => ({
  total: tickets.value.length,
  open: tickets.value.filter((ticket) => ticket.status === "Open").length,
  progress: tickets.value.filter((ticket) => ticket.status === "In Progress")
    .length,
  resolved: tickets.value.filter(
    (ticket) => ticket.status === "Resolved" || ticket.status === "Closed",
  ).length,
}));

function errorMessage(error, fallback) {
  return error?.data?.statusMessage || error?.statusMessage || fallback;
}

function dashboardPath(role) {
  return role === "admin" ? "/admin" : role === "support" ? "/support" : "/user";
}

function statusType(status) {
  return {
    Open: "warning",
    "In Progress": "primary",
    Resolved: "success",
    Closed: "info",
  }[status];
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

async function loadTickets({ alertOnNew = false } = {}) {
  const latestTickets = await $fetch("/api/tickets");

  if (
    alertOnNew &&
    hasTicketSnapshot &&
    activeTab.value !== "tickets" &&
    latestTickets.some((ticket) => !knownTicketIds.has(String(ticket.id)))
  ) {
    hasNewTickets.value = true;
  }

  tickets.value = latestTickets;
  knownTicketIds = new Set(latestTickets.map((ticket) => String(ticket.id)));
  hasTicketSnapshot = true;
}

async function loadUsers() {
  if (profile.value?.role === "admin") {
    users.value = await $fetch("/api/users");
  }
}

async function initialize() {
  loading.value = true;
  try {
    const response = await $fetch("/api/auth/me");
    profile.value = response.user;
    profileForm.email = response.user.email;

    if (response.user.role !== props.expectedRole) {
      await router.replace(dashboardPath(response.user.role));
      return;
    }

    await Promise.all([loadTickets(), loadUsers()]);
  } catch (error) {
    ElMessage.error(errorMessage(error, "Could not load your dashboard"));
    if (error?.statusCode === 401 || error?.status === 401) {
      await router.replace("/login");
    }
  } finally {
    loading.value = false;
  }
}

async function refreshTickets() {
  if (refreshingTickets.value || dialogOpen.value) return;
  refreshingTickets.value = true;
  try {
    await loadTickets({ alertOnNew: true });
    ticketRefreshErrorShown = false;
  } catch (error) {
    if (error?.statusCode === 401 || error?.status === 401) {
      await router.replace("/login");
      return;
    }
    console.error("Ticket auto-refresh failed:", error);
    if (!ticketRefreshErrorShown) {
      ElMessage.error(errorMessage(error, "Could not refresh tickets"));
      ticketRefreshErrorShown = true;
    }
  } finally {
    refreshingTickets.value = false;
  }
}

function handleNavigate(tab) {
  activeTab.value = tab;
  if (tab === "tickets") {
    hasNewTickets.value = false;
    void refreshTickets();
  }
}

function openCreateDialog() {
  editingId.value = null;
  editingAssigneeName.value = "";
  Object.assign(ticketForm, blankTicket());
  dialogOpen.value = true;
}

function openEditDialog(ticket) {
  editingId.value = ticket.id;
  editingAssigneeName.value = ticket.assignee_name || "";
  Object.assign(ticketForm, {
    title: ticket.title,
    description: ticket.description || "",
    category: ticket.category || "",
    priority: ticket.priority,
    status: ticket.status,
    assigned_to: ticket.assigned_to == null ? "" : String(ticket.assigned_to),
  });
  dialogOpen.value = true;
}

async function saveTicket() {
  if (!ticketForm.title.trim()) {
    ElMessage.error("Ticket title is required");
    return;
  }
  if (editingId.value === null && !ticketForm.description.trim()) {
    ElMessage.error("Ticket description is required");
    return;
  }

  saving.value = true;
  try {
    if (editingId.value === null) {
      await $fetch("/api/tickets", {
        method: "POST",
        body: { ...ticketForm },
      });
      ElMessage.success("Ticket created");
    } else {
      await $fetch(`/api/tickets/${editingId.value}`, {
        method: "PUT",
        body: { ...ticketForm },
      });
      ElMessage.success("Ticket updated");
    }

    dialogOpen.value = false;
    await loadTickets();
  } catch (error) {
    ElMessage.error(errorMessage(error, "Could not save ticket"));
  } finally {
    saving.value = false;
  }
}

async function deleteTicket(ticket) {
  try {
    await $fetch(`/api/tickets/${ticket.id}`, { method: "DELETE" });
    await loadTickets();
    ElMessage.success("Ticket deleted");
  } catch (error) {
    ElMessage.error(errorMessage(error, "Could not delete ticket"));
  }
}

async function deleteSelectedTickets(selected) {
  if (!selected.length) return;
  deletingSelected.value = true;
  try {
    const results = await Promise.allSettled(
      selected.map((ticket) =>
        $fetch(`/api/tickets/${ticket.id}`, { method: "DELETE" }),
      ),
    );
    const deletedCount = results.filter(
      (result) => result.status === "fulfilled",
    ).length;
    const failedCount = results.length - deletedCount;
    await loadTickets();

    if (!failedCount) {
      ElMessage.success(`${deletedCount} ticket${deletedCount === 1 ? "" : "s"} deleted`);
    } else if (deletedCount) {
      ElMessage.warning(`${deletedCount} deleted; ${failedCount} could not be deleted`);
    } else {
      const failure = results.find((result) => result.status === "rejected");
      ElMessage.error(
        errorMessage(failure?.reason, "Could not delete selected tickets"),
      );
    }
  } catch (error) {
    ElMessage.error(errorMessage(error, "Could not refresh tickets"));
  } finally {
    deletingSelected.value = false;
  }
}

function openUserDialog() {
  Object.assign(userForm, {
    name: "",
    email: "",
    password: "",
    role: "user",
  });
  userDialogOpen.value = true;
}

async function createUser() {
  savingUser.value = true;
  try {
    const user = await $fetch("/api/users", {
      method: "POST",
      body: { ...userForm },
    });
    users.value = [user, ...users.value];
    userDialogOpen.value = false;
    ElMessage.success("Account created");
  } catch (error) {
    ElMessage.error(errorMessage(error, "Could not create account"));
  } finally {
    savingUser.value = false;
  }
}

async function deleteUser(user) {
  try {
    await $fetch(`/api/users/${user.id}`, { method: "DELETE" });
    users.value = users.value.filter((item) => item.id !== user.id);
    ElMessage.success("Account deleted");
  } catch (error) {
    ElMessage.error(errorMessage(error, "Could not delete account"));
  }
}

async function updateProfile(form) {
  if (form.newPassword !== form.confirmPassword) {
    ElMessage.error("New passwords do not match");
    return;
  }

  savingProfile.value = true;
  try {
    const response = await $fetch("/api/auth/me", {
      method: "PUT",
      body: {
        email: form.email,
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      },
    });
    profile.value = response.user;
    profileForm.email = response.user.email;
    profileForm.currentPassword = "";
    profileForm.newPassword = "";
    profileForm.confirmPassword = "";
    ElMessage.success("Profile updated");
  } catch (error) {
    ElMessage.error(errorMessage(error, "Could not update profile"));
  } finally {
    savingProfile.value = false;
  }
}

async function logout() {
  try {
    await $fetch("/api/auth/logout", { method: "POST" });
    await router.replace("/login");
  } catch (error) {
    ElMessage.error(errorMessage(error, "Could not sign out"));
  }
}

onMounted(() => {
  void initialize();
  ticketRefreshTimer = setInterval(() => {
    if (document.visibilityState === "visible") {
      void refreshTickets();
    }
  }, 10000);
});

onUnmounted(() => {
  if (ticketRefreshTimer) clearInterval(ticketRefreshTimer);
});
</script>
