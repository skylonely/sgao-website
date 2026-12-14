<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vitepress";
import { bookModules, type BookModule } from "../../book-modules";

const route = useRoute();

interface BreadcrumbItem {
  label: string;
  link?: string;
}

function normalizePath(path: string) {
  return path.replace(/\.html$/, "").replace(/\/index$/, "/");
}

const crumbs = computed<BreadcrumbItem[]>(() => {
  const current = normalizePath(route.path);
  const items: BreadcrumbItem[] = [{ label: "知识库", link: "/" }];

  const books: BookModule[] = Object.values(bookModules);
  for (const book of books) {
    if (current.startsWith(book.base)) {
      items.push({ label: book.title, link: book.base });
      for (const section of book.sections) {
        const hit = section.items.find(
          (item) => normalizePath(item.link) === current,
        );
        if (hit) {
          items.push({ label: section.text });
          return items;
        }
      }
      if (
        book.appendices?.some((item) => normalizePath(item.link) === current)
      ) {
        items.push({ label: "附录" });
      }
      return items;
    }
  }

  if (current.startsWith("/guide/")) {
    items.push({ label: "平台与规范" });
  } else if (current.startsWith("/ai/")) {
    items.push({ label: "AI 基础", link: current === "/ai/" ? undefined : "/ai/" });
  }

  return items;
});
</script>

<template>
  <nav v-if="crumbs.length > 1" class="doc-breadcrumb" aria-label="面包屑导航">
    <template v-for="(crumb, index) in crumbs" :key="`${crumb.label}-${index}`">
      <span v-if="index > 0" class="doc-breadcrumb__sep" aria-hidden="true">/</span>
      <a v-if="crumb.link" :href="crumb.link" class="doc-breadcrumb__link">
        {{ crumb.label }}
      </a>
      <span v-else class="doc-breadcrumb__current">{{ crumb.label }}</span>
    </template>
  </nav>
</template>
