<!-- dashboard main tab slot -->
<template>
  <component :is="activeComponent" v-bind="$attrs" />
</template>

<script setup>
import { computed } from "vue";
import OverviewTab from "./OverviewTab.vue";
import TicketsTab from "./TicketsTab.vue";
import UsersTab from "./UsersTab.vue";
import ProfileTab from "./ProfileTab.vue";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  activeTab: { type: String, default: "overview" },
});

const tabComponents = {
  overview: OverviewTab,
  tickets: TicketsTab,
  users: UsersTab,
  profile: ProfileTab,
};

const activeComponent = computed(
  () => tabComponents[props.activeTab] || OverviewTab,
);
</script>
