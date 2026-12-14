<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { bookModules } from "../../book-modules";

const props = defineProps<{
  bookId: keyof typeof bookModules;
}>();

const book = computed(() => bookModules[props.bookId]);
const chapterCount = computed(() =>
  book.value.sections.reduce((total, section) => total + section.items.length, 0),
);
const firstChapter = computed(() => book.value.sections[0]?.items[0]);
const isLargeBook = computed(() => chapterCount.value > 60);

const query = ref("");
const selectedPart = ref<number | "all">("all");
const expandedParts = ref<Record<number, boolean>>({});

function resetExpanded(large: boolean) {
  const map: Record<number, boolean> = {};
  book.value.sections.forEach((_, idx) => {
    map[idx] = !large || idx < 2;
  });
  expandedParts.value = map;
}

watch(
  () => props.bookId,
  () => {
    query.value = "";
    selectedPart.value = "all";
    resetExpanded(isLargeBook.value);
  },
  { immediate: true },
);

const normalizedQuery = computed(() => query.value.trim().toLowerCase());

const filteredSections = computed(() => {
  const q = normalizedQuery.value;
  return book.value.sections
    .map((section, originalIndex) => {
      if (selectedPart.value !== "all" && selectedPart.value !== originalIndex) {
        return null;
      }
      const items = q
        ? section.items.filter(
            (item) =>
              item.text.toLowerCase().includes(q) ||
              item.description.toLowerCase().includes(q) ||
              section.text.toLowerCase().includes(q),
          )
        : section.items;
      if (q && items.length === 0) return null;
      return {
        section,
        originalIndex,
        items,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
});

const matchedCount = computed(() =>
  filteredSections.value.reduce((total, entry) => total + entry.items.length, 0),
);

const allExpanded = computed(() =>
  book.value.sections.every((_, idx) => expandedParts.value[idx] !== false),
);

function togglePart(index: number) {
  expandedParts.value = {
    ...expandedParts.value,
    [index]: !isPartOpen(index),
  };
}

function isPartOpen(index: number) {
  if (normalizedQuery.value.length > 0 || selectedPart.value !== "all") {
    return true;
  }
  return expandedParts.value[index] !== false;
}

function toggleAllParts() {
  const next = !allExpanded.value;
  const map: Record<number, boolean> = {};
  book.value.sections.forEach((_, idx) => {
    map[idx] = next;
  });
  expandedParts.value = map;
}

function chapterNumber(text: string) {
  return text.match(/^\d+/)?.[0] ?? "";
}

function chapterTitle(text: string) {
  return text.replace(/^\d+\s*/, "");
}

function cleanSectionTitle(text: string) {
  return text.replace(/^第.+部分\s*·\s*/, "");
}
</script>

<template>
  <div class="book-landing">
    <div class="book-back-row">
      <a href="/" class="book-back-link">← 返回知识库首页</a>
    </div>

    <section class="book-hero">
      <div class="book-hero__meta">
        <span class="book-kicker">{{ book.kicker }}</span>
        <span class="meta-pill meta-pill--soft">
          {{ book.sections.length }} 个学习阶段
        </span>
      </div>
      <h1>{{ book.title }}</h1>
      <p class="book-lead">{{ book.summary }}</p>

      <div class="book-actions">
        <a
          v-if="firstChapter"
          class="docs-btn docs-btn--primary docs-btn--lg"
          :href="firstChapter.link"
        >
          从第一章开始 →
        </a>
        <a class="docs-btn docs-btn--secondary docs-btn--lg" href="#课程目录">
          浏览课程目录
        </a>
      </div>

      <div class="book-stats">
        <div>
          <strong>{{ chapterCount }}</strong>
          <span>学习单元</span>
        </div>
        <div>
          <strong>{{ book.sections.length }}</strong>
          <span>学习阶段</span>
        </div>
        <div>
          <strong>{{ book.appendices?.length ? `${book.appendices.length} 篇` : "体系化" }}</strong>
          <span>{{ book.appendices?.length ? "速查附录" : "从原理到实战" }}</span>
        </div>
        <div>
          <strong>持续维护</strong>
          <span>理论与实践结合</span>
        </div>
      </div>
    </section>

    <section class="book-overview">
      <div class="book-overview-card">
        <span class="book-label">适合谁</span>
        <h2>{{ book.audience.title }}</h2>
        <p>{{ book.audience.description }}</p>
      </div>
      <div class="book-overview-card">
        <span class="book-label">学完以后</span>
        <h2>{{ book.outcome.title }}</h2>
        <p>{{ book.outcome.description }}</p>
      </div>
    </section>

    <section class="book-curriculum">
      <div class="book-section-heading">
        <div>
          <span class="book-label">CURRICULUM</span>
          <h2 id="课程目录">课程目录</h2>
          <p>按阶段连续学习，或直接搜索定位当前最需要的章节。</p>
        </div>

        <div class="book-search-box">
          <svg
            class="docs-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.8-3.8" />
          </svg>
          <input
            v-model="query"
            type="search"
            placeholder="筛选本专栏章节…"
            aria-label="筛选本专栏章节"
          />
          <button
            v-if="query"
            type="button"
            class="book-search-box__clear"
            aria-label="清空筛选"
            @click="query = ''"
          >
            ×
          </button>
        </div>
      </div>

      <div v-if="book.sections.length > 3" class="book-part-toolbar">
        <div class="book-part-pills" role="group" aria-label="按阶段筛选">
          <button
            type="button"
            class="book-part-pill"
            :aria-pressed="selectedPart === 'all'"
            @click="selectedPart = 'all'"
          >
            全部阶段 <em>{{ chapterCount }}</em>
          </button>
          <button
            v-for="(section, idx) in book.sections"
            :key="section.text"
            type="button"
            class="book-part-pill"
            :aria-pressed="selectedPart === idx"
            @click="selectedPart = idx"
          >
            {{ String(idx + 1).padStart(2, "0") }} · {{ cleanSectionTitle(section.text) }}
            <em>{{ section.items.length }}</em>
          </button>
        </div>

        <button
          v-if="isLargeBook && selectedPart === 'all' && !normalizedQuery"
          type="button"
          class="docs-btn docs-btn--secondary book-expand-btn"
          @click="toggleAllParts"
        >
          {{ allExpanded ? "收起全部阶段" : "展开全部阶段" }}
        </button>
      </div>

      <p v-if="normalizedQuery" class="book-filter-status" aria-live="polite">
        找到 {{ matchedCount }} / {{ chapterCount }} 篇匹配章节
      </p>

      <div v-if="filteredSections.length > 0" class="book-parts-list">
        <div
          v-for="{ section, originalIndex, items } in filteredSections"
          :key="section.text"
          class="book-part"
        >
          <button
            type="button"
            class="book-part-header"
            :aria-expanded="isPartOpen(originalIndex)"
            @click="togglePart(originalIndex)"
          >
            <div class="book-part-title">
              <span class="book-part-index">
                PART {{ String(originalIndex + 1).padStart(2, "0") }}
              </span>
              <h3>{{ cleanSectionTitle(section.text) }}</h3>
              <span class="book-part-count">{{ items.length }} 篇</span>
            </div>
            <span
              class="book-part-chevron"
              :class="{ 'is-open': isPartOpen(originalIndex) }"
              aria-hidden="true"
            >
              ▾
            </span>
          </button>

          <div v-show="isPartOpen(originalIndex)" class="book-chapter-grid">
            <a
              v-for="chapter in items"
              :key="chapter.link"
              class="book-chapter"
              :href="chapter.link"
            >
              <b v-if="chapterNumber(chapter.text)" class="book-chapter__num">
                {{ chapterNumber(chapter.text) }}
              </b>
              <div class="book-chapter__body">
                <strong>{{ chapterTitle(chapter.text) }}</strong>
                <span>{{ chapter.description }}</span>
              </div>
              <i aria-hidden="true">→</i>
            </a>
          </div>
        </div>
      </div>

      <div v-else class="book-empty-state">
        <p>没有找到与“{{ query }}”相关的章节。</p>
        <button
          type="button"
          class="docs-btn docs-btn--secondary"
          @click="query = ''; selectedPart = 'all'"
        >
          重置筛选
        </button>
      </div>
    </section>

    <section v-if="book.appendices?.length" class="book-closing">
      <div>
        <span class="book-label">附录</span>
        <h2>需要快速查阅？</h2>
        <p>主课程之外的速查指南和补充材料统一收录在这里。</p>
      </div>
      <div class="book-closing__links">
        <a
          v-for="appendix in book.appendices"
          :key="appendix.link"
          :href="appendix.link"
          class="docs-btn docs-btn--secondary"
        >
          打开 {{ appendix.text }} →
        </a>
      </div>
    </section>
  </div>
</template>
