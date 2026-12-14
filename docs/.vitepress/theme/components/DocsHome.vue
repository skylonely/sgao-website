<script setup lang="ts">
import { computed, ref } from "vue";
import { bookModules, type BookModule } from "../../book-modules";

type FilterTab = "all" | "books" | "core" | "cloudflare";

const activeTab = ref<FilterTab>("all");

interface BookCardItem {
  id: string;
  index: string;
  title: string;
  summary: string;
  base: string;
  firstLink: string;
  sectionCount: number;
  chapterCount: number;
  appendixCount: number;
  tone: "blue" | "indigo" | "teal" | "violet";
  badge: string;
  icon: "architect" | "cloud" | "git" | "container";
}

function toBookCard(
  book: BookModule,
  index: string,
  tone: BookCardItem["tone"],
  badge: string,
  icon: BookCardItem["icon"],
): BookCardItem {
  const chapterCount = book.sections.reduce(
    (sum, section) => sum + section.items.length,
    0,
  );
  return {
    id: book.id,
    index,
    title: book.title,
    summary: book.summary,
    base: book.base,
    firstLink: book.sections[0]?.items[0]?.link ?? book.base,
    sectionCount: book.sections.length,
    chapterCount,
    appendixCount: book.appendices?.length ?? 0,
    tone,
    badge,
    icon,
  };
}

const books = computed<BookCardItem[]>(() => [
  toBookCard(
    bookModules.systemArchitect,
    "BOOK 01",
    "indigo",
    "软考高级专题",
    "architect",
  ),
  toBookCard(
    bookModules.cloudNative,
    "BOOK 02",
    "blue",
    "Docker + K8s",
    "container",
  ),
  toBookCard(bookModules.git, "BOOK 03", "teal", "工程基础", "git"),
  toBookCard(
    bookModules.cloudflare,
    "BOOK 04",
    "violet",
    "平台落地实战",
    "cloud",
  ),
]);

const coreDocs = [
  {
    title: "SGAO Platform 架构",
    description: "统一域名规划、Cloudflare Workers、R2 与多站点协作体系",
    link: "/guide/platform-architecture",
    tag: "平台总览",
    tone: "blue",
    icon: "layers",
  },
  {
    title: "AI 基础概念指南",
    description: "系统理清 API、CLI、Prompt、MCP、Skill 与 Agent 的协作边界",
    link: "/ai/",
    tag: "AI 开发",
    tone: "violet",
    icon: "sparkles",
  },
  {
    title: "文档写作规范",
    description: "统一目录命名、标题层级、Frontmatter 与长期维护约定",
    link: "/guide/writing-standard",
    tag: "维护标准",
    tone: "teal",
    icon: "file",
  },
  {
    title: "Book Module 规范",
    description: "长专栏的分册结构、侧边栏生成与着陆页数据模型说明",
    link: "/guide/book-module-standard",
    tag: "专栏模板",
    tone: "amber",
    icon: "book",
  },
] as const;

const cloudflareGuides = [
  {
    title: "Workers 自动部署",
    description: "主站与知识库同仓多 Worker 自动构建和发布流程",
    link: "/cloudflare/workers-auto-deploy",
    tag: "CI/CD",
    tone: "blue",
  },
  {
    title: "Travel 旅行站部署",
    description: "独立子域名、第三个 Worker 与 GitHub 自动触发配置",
    link: "/cloudflare/travel-worker-deployment",
    tag: "多站点",
    tone: "teal",
  },
  {
    title: "DNS 与域名规划",
    description: "域名解析记录、橙云代理状态与 Worker Custom Domain 绑定",
    link: "/cloudflare/dns-domain",
    tag: "网络入口",
    tone: "indigo",
  },
  {
    title: "Spaceship 域名接入",
    description: "从注册购买、切换 Nameserver 到 Cloudflare 托管上线",
    link: "/cloudflare/spaceship-worker-deployment",
    tag: "接入指南",
    tone: "amber",
  },
  {
    title: "Image Center 与 R2",
    description: "基于 R2、Worker 与边缘缓存打造个人图床和图片管理中心",
    link: "/cloudflare/image-center",
    tag: "对象存储",
    tone: "rose",
  },
] as const;

const readingPath = [
  {
    step: "01",
    title: "SGAO Platform 全局架构",
    note: "了解多站点域名、Worker 与 R2 的整体分工",
    link: "/guide/platform-architecture",
  },
  {
    step: "02",
    title: "Workers 自动部署实践",
    note: "掌握同仓库多 Worker 自动构建与发布机制",
    link: "/cloudflare/workers-auto-deploy",
  },
  {
    step: "03",
    title: "Image Center 图片中心架构",
    note: "查看 R2 存储、上传鉴权与缓存策略落地细节",
    link: "/cloudflare/image-center",
  },
  {
    step: "04",
    title: "AI 开发概念全景梳理",
    note: "串起 API、CLI、Prompt、MCP、Skill 与 Agent",
    link: "/ai/api-cli-prompt-mcp-skill-agent",
  },
] as const;

const recentHighlights = computed(() => [
  {
    title: "Docker + Kubernetes 云原生专题（全 50 章）",
    meta: "云原生",
    link: "/cloud-native/",
  },
  {
    title: `系统架构设计师（${bookModules.systemArchitect.sections.reduce((n, s) => n + s.items.length, 0)} 篇 · 含案例分析二 151 篇）`,
    meta: "软考专题",
    link: "/ruankao/system-architect/",
  },
  {
    title: "Git 完整专栏（12 章 + GitHub 快速指南）",
    meta: "工程基础",
    link: "/git/",
  },
  {
    title: "API、CLI、Prompt、MCP、Skill 与 Agent",
    meta: "AI 基础",
    link: "/ai/api-cli-prompt-mcp-skill-agent",
  },
  {
    title: "Spaceship 域名接入与 Worker 部署指南",
    meta: "Cloudflare",
    link: "/cloudflare/spaceship-worker-deployment",
  },
]);

const totalBookDocs = computed(() =>
  books.value.reduce((sum, b) => sum + b.chapterCount + b.appendixCount, 0),
);
const totalDocCount = computed(() => totalBookDocs.value + coreDocs.length + 1);

const quickTopics = [
  { label: "软考架构师", link: "/ruankao/system-architect/" },
  { label: "Docker + K8s", link: "/cloud-native/" },
  { label: "Git 专栏", link: "/git/" },
  { label: "Cloudflare", link: "/cloudflare/" },
  { label: "平台架构", link: "/guide/platform-architecture" },
  { label: "AI 基础", link: "/ai/" },
] as const;

function openLocalSearch() {
  if (typeof document === "undefined") return;
  const searchBtn = document.querySelector<HTMLButtonElement>(
    "#local-search .DocSearch-Button",
  );
  if (searchBtn) {
    searchBtn.click();
    return;
  }
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "/" }));
}
</script>

<template>
  <div class="docs-home">
    <section class="docs-hero">
      <div class="docs-hero__inner">
        <h1>SGAO 知识库</h1>
        <p class="docs-hero__subtitle">
          记录真实实践，沉淀可复用经验 · 收录 {{ books.length }} 大系列专栏、{{ totalDocCount }} 篇系统文档
        </p>

        <button
          type="button"
          class="docs-hero-search"
          aria-label="打开全站文档搜索"
          @click="openLocalSearch"
        >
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
          <span class="docs-hero-search__placeholder">
            搜索 {{ totalDocCount }} 篇文档、章节或关键字…
          </span>
          <kbd aria-hidden="true">/</kbd>
        </button>

        <div class="docs-hero-topics" aria-label="快捷专题入口">
          <a
            v-for="topic in quickTopics"
            :key="topic.link"
            :href="topic.link"
            class="docs-topic-pill"
          >
            {{ topic.label }}
          </a>
        </div>
      </div>
    </section>

    <div class="docs-home-wrap">
      <div class="docs-controls">
        <div class="docs-filters" role="group" aria-label="按分类筛选知识库">
          <button
            type="button"
            class="docs-filter"
            :aria-pressed="activeTab === 'all'"
            @click="activeTab = 'all'"
          >
            <svg class="docs-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m12 3 8.5 4.5L12 12 3.5 7.5 12 3Z" />
              <path d="m3.5 12 8.5 4.5 8.5-4.5" />
              <path d="m3.5 16.5 8.5 4.5 8.5-4.5" />
            </svg>
            <span>全部内容</span>
          </button>
          <button
            type="button"
            class="docs-filter"
            :aria-pressed="activeTab === 'books'"
            @click="activeTab = 'books'"
          >
            <svg class="docs-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
            </svg>
            <span>系列专栏</span>
            <em>{{ books.length }}</em>
          </button>
          <button
            type="button"
            class="docs-filter"
            :aria-pressed="activeTab === 'core'"
            @click="activeTab = 'core'"
          >
            <svg class="docs-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8" />
            </svg>
            <span>核心文档</span>
            <em>{{ coreDocs.length }}</em>
          </button>
          <button
            type="button"
            class="docs-filter"
            :aria-pressed="activeTab === 'cloudflare'"
            @click="activeTab = 'cloudflare'"
          >
            <svg class="docs-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M17.5 19H9a5 5 0 0 1-.8-9.9A7 7 0 0 1 21 11.5a4 4 0 0 1-3.5 7.5Z" />
            </svg>
            <span>Cloudflare 实践</span>
            <em>{{ cloudflareGuides.length }}</em>
          </button>
        </div>

        <div class="docs-controls-right">
          <a class="docs-btn docs-btn--secondary" href="/guide/writing-standard">
            写作规范
          </a>
          <a class="docs-btn docs-btn--primary" href="/ruankao/system-architect/">
            进入软考专题 →
          </a>
        </div>
      </div>

      <!-- 系列专栏 -->
      <section
        v-if="activeTab === 'all' || activeTab === 'books'"
        class="docs-section"
      >
        <div class="docs-section__head">
          <div>
            <h2>系列专栏</h2>
            <p>按阶段系统学习的深度专题，覆盖架构设计、云原生、Git 与 Cloudflare 实战</p>
          </div>
          <span class="docs-section__badge">{{ books.length }} 本专栏 · {{ totalBookDocs }} 篇</span>
        </div>

        <div class="book-showcase-grid">
          <article
            v-for="book in books"
            :key="book.id"
            class="book-showcase-card"
          >
            <a :href="book.base" class="book-showcase-card__body">
              <div class="book-showcase-card__top">
                <span :class="['card-icon', `card-icon--${book.tone}`]">
                  <svg v-if="book.icon === 'architect'" class="docs-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="3" y="3" width="7" height="7" rx="1.5" />
                    <rect x="14" y="3" width="7" height="7" rx="1.5" />
                    <rect x="14" y="14" width="7" height="7" rx="1.5" />
                    <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  </svg>
                  <svg v-else-if="book.icon === 'container'" class="docs-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M12 2.8 4 7.4v9.2l8 4.6 8-4.6V7.4L12 2.8Z" />
                    <path d="M12 12 4 7.4M12 12l8-4.6M12 12v9.2" />
                  </svg>
                  <svg v-else-if="book.icon === 'git'" class="docs-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="6" cy="6" r="2.5" />
                    <circle cx="18" cy="6" r="2.5" />
                    <circle cx="6" cy="18" r="2.5" />
                    <path d="M6 8.5v7M18 8.5a6 6 0 0 1-6 6H8.5" />
                  </svg>
                  <svg v-else class="docs-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M17.5 19H9a5 5 0 0 1-.8-9.9A7 7 0 0 1 21 11.5a4 4 0 0 1-3.5 7.5Z" />
                  </svg>
                </span>
                <div class="book-showcase-card__pills">
                  <span class="meta-pill">{{ book.index }}</span>
                  <span class="meta-pill meta-pill--soft">{{ book.badge }}</span>
                </div>
              </div>

              <h3>{{ book.title }}</h3>
              <p>{{ book.summary }}</p>
            </a>

            <div class="book-showcase-card__footer">
              <span class="book-showcase-card__stats">
                {{ book.sectionCount }} 阶段 · {{ book.chapterCount }} 篇<template v-if="book.appendixCount"> + {{ book.appendixCount }} 附录</template>
              </span>
              <div class="book-showcase-card__actions">
                <a :href="book.firstLink" class="inline-link inline-link--muted">
                  从头阅读
                </a>
                <a :href="book.base" class="inline-link">
                  浏览目录 →
                </a>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- 核心文档 -->
      <section
        v-if="activeTab === 'all' || activeTab === 'core'"
        class="docs-section"
      >
        <div class="docs-section__head">
          <div>
            <h2>核心文档与规范</h2>
            <p>了解 SGAO 平台组成、AI 概念基础与知识库写作约定</p>
          </div>
        </div>

        <div class="docs-card-grid docs-card-grid--4">
          <a
            v-for="doc in coreDocs"
            :key="doc.link"
            :href="doc.link"
            class="docs-item-card"
          >
            <div class="docs-item-card__top">
              <span :class="['card-icon card-icon--sm', `card-icon--${doc.tone}`]">
                <svg v-if="doc.icon === 'layers'" class="docs-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m12 3 8.5 4.5L12 12 3.5 7.5 12 3Z" />
                  <path d="m3.5 12 8.5 4.5 8.5-4.5" />
                  <path d="m3.5 16.5 8.5 4.5 8.5-4.5" />
                </svg>
                <svg v-else-if="doc.icon === 'sparkles'" class="docs-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
                  <path d="M19 15v4M17 17h4" />
                </svg>
                <svg v-else-if="doc.icon === 'file'" class="docs-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7Z" />
                  <path d="M14 2v5h5M9 13h6M9 17h4" />
                </svg>
                <svg v-else class="docs-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
                </svg>
              </span>
              <span class="meta-pill meta-pill--soft">{{ doc.tag }}</span>
            </div>
            <h3>{{ doc.title }}</h3>
            <p>{{ doc.description }}</p>
            <span class="docs-item-card__arrow" aria-hidden="true">阅读文档 →</span>
          </a>
        </div>
      </section>

      <!-- Cloudflare 实践 -->
      <section
        v-if="activeTab === 'all' || activeTab === 'cloudflare'"
        class="docs-section"
      >
        <div class="docs-section__head">
          <div>
            <h2>Cloudflare 落地实践</h2>
            <p>围绕 sgao.cc 生产环境整理并持续维护的部署与存储方案</p>
          </div>
          <a href="/cloudflare/" class="inline-link">查看完整专题 →</a>
        </div>

        <div class="docs-card-grid docs-card-grid--3">
          <a
            v-for="item in cloudflareGuides"
            :key="item.link"
            :href="item.link"
            class="docs-item-card docs-item-card--compact"
          >
            <div class="docs-item-card__top">
              <span :class="['dot-tag', `dot-tag--${item.tone}`]">
                <i aria-hidden="true" />
                {{ item.tag }}
              </span>
              <span class="docs-item-card__chevron" aria-hidden="true">→</span>
            </div>
            <h3>{{ item.title }}</h3>
            <p>{{ item.description }}</p>
          </a>
        </div>
      </section>

      <!-- 底部双栏速览 -->
      <section v-if="activeTab === 'all'" class="docs-section docs-two-col">
        <div class="docs-panel">
          <div class="docs-panel__head">
            <h2>推荐阅读顺序</h2>
            <p>首次浏览 SGAO 知识库？按此路径快速了解全站技术脉络</p>
          </div>
          <div class="docs-link-list">
            <a
              v-for="item in readingPath"
              :key="item.link"
              :href="item.link"
              class="docs-link-row"
            >
              <span class="docs-step-num">{{ item.step }}</span>
              <div class="docs-link-row__text">
                <strong>{{ item.title }}</strong>
                <span>{{ item.note }}</span>
              </div>
              <span class="docs-link-row__arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <div class="docs-panel">
          <div class="docs-panel__head">
            <h2>近期更新与高频入口</h2>
            <p>当前持续维护的重点专栏与核心文档</p>
          </div>
          <div class="docs-link-list">
            <a
              v-for="item in recentHighlights"
              :key="item.link"
              :href="item.link"
              class="docs-link-row"
            >
              <span class="meta-pill meta-pill--soft docs-link-row__tag">
                {{ item.meta }}
              </span>
              <div class="docs-link-row__text">
                <strong>{{ item.title }}</strong>
              </div>
              <span class="docs-link-row__arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
