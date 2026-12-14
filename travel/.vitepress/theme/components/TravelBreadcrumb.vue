<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vitepress";

const route = useRoute();

interface BreadcrumbItem {
  label: string;
  link?: string;
}

const crumbs = computed<BreadcrumbItem[]>(() => {
  const path = route.path.replace(/\.html$/, "").replace(/\/index$/, "/");
  const items: BreadcrumbItem[] = [{ label: "旅行首页", link: "/" }];

  if (path.startsWith("/shenyang-dandong-dalian/")) {
    items.push({
      label: "沈阳 · 丹东 · 大连",
      link:
        path === "/shenyang-dandong-dalian/"
          ? undefined
          : "/shenyang-dandong-dalian/",
    });
    if (path.endsWith("/itinerary")) {
      items.push({ label: "6日5晚旅行攻略" });
    } else if (path.endsWith("/checklist")) {
      items.push({ label: "旅行准备清单" });
    }
  }

  return items;
});
</script>

<template>
  <nav v-if="crumbs.length > 1" class="travel-breadcrumb" aria-label="面包屑导航">
    <template v-for="(crumb, index) in crumbs" :key="`${crumb.label}-${index}`">
      <span v-if="index > 0" class="travel-breadcrumb__sep" aria-hidden="true">/</span>
      <a v-if="crumb.link" :href="crumb.link" class="travel-breadcrumb__link">
        {{ crumb.label }}
      </a>
      <span v-else class="travel-breadcrumb__current">{{ crumb.label }}</span>
    </template>
  </nav>
</template>
