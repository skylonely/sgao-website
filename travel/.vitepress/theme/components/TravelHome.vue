<script setup lang="ts">
import { northeastTrip } from "../../trips";

const trip = northeastTrip;

const quickLinks = [
  { label: "东北六日行", link: trip.overviewLink },
  { label: "6日5晚攻略", link: trip.itineraryLink },
  { label: "出发准备清单", link: trip.checklistLink },
  { label: "沈阳", link: trip.cities[0].link },
  { label: "丹东", link: trip.cities[1].link },
  { label: "大连", link: trip.cities[2].link },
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
  <div class="travel-home">
    <section class="travel-hero">
      <div class="travel-hero__inner">
        <h1>把旅程提前走一遍</h1>
        <p class="travel-hero__subtitle">
          行程攻略、出发清单，以及路上的真实记录 · {{ trip.title }}（{{ trip.duration }}）
        </p>

        <button
          type="button"
          class="travel-hero-search"
          aria-label="打开旅行站搜索"
          @click="openLocalSearch"
        >
          <svg
            class="travel-icon"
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
          <span class="travel-hero-search__placeholder">
            搜索城市、景点、美食或出发清单项…
          </span>
          <kbd aria-hidden="true">/</kbd>
        </button>

        <div class="travel-hero-pills" aria-label="快捷入口">
          <a
            v-for="item in quickLinks"
            :key="item.link"
            :href="item.link"
            class="travel-topic-pill"
          >
            {{ item.label }}
          </a>
        </div>
      </div>
    </section>

    <div class="travel-wrap">
      <!-- 精选行程主卡片 -->
      <section class="travel-section">
        <div class="travel-section__head">
          <div>
            <h2>当前行程</h2>
            <p>把路线、交通、住宿和出发准备收在同一张清晰的卡片里</p>
          </div>
          <span class="meta-pill">{{ trip.badge }}</span>
        </div>

        <article class="featured-trip-card">
          <div class="featured-trip-card__content">
            <div class="featured-trip-card__badges">
              <span class="meta-pill">{{ trip.duration }}</span>
              <span class="meta-pill meta-pill--soft">{{ trip.dates }}</span>
              <span class="meta-pill meta-pill--soft">{{ trip.transport }}</span>
            </div>

            <h3>{{ trip.title }}</h3>
            <p class="featured-trip-card__desc">{{ trip.subtitle }}</p>

            <div class="route-strip" aria-label="旅行路线">
              <svg
                class="travel-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <circle cx="6" cy="19" r="3" />
                <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
                <circle cx="18" cy="5" r="3" />
              </svg>
              <span>{{ trip.route }}</span>
            </div>

            <div class="featured-trip-card__actions">
              <a
                :href="trip.itineraryLink"
                class="travel-btn travel-btn--primary"
              >
                查看 6 日攻略 →
              </a>
              <a
                :href="trip.checklistLink"
                class="travel-btn travel-btn--secondary"
              >
                出发准备清单
              </a>
              <a
                :href="trip.overviewLink"
                class="travel-btn travel-btn--ghost"
              >
                行程概览
              </a>
            </div>
          </div>

          <a :href="trip.overviewLink" class="featured-trip-card__media">
            <img :src="trip.coverImage" :alt="trip.coverAlt" loading="eager" />
          </a>
        </article>
      </section>

      <!-- 三城亮点 -->
      <section class="travel-section">
        <div class="travel-section__head">
          <div>
            <h2>三城风物</h2>
            <p>从沈阳的历史厚重，到丹东的边境江风，再到大连的山海夜色</p>
          </div>
          <a :href="trip.overviewLink" class="inline-link">查看完整概览 →</a>
        </div>

        <div class="city-grid">
          <a
            v-for="city in trip.cities"
            :key="city.name"
            :href="city.link"
            class="city-card"
          >
            <div class="city-card__top">
              <span :class="['card-icon', `card-icon--${city.tone}`]">
                <svg
                  v-if="city.name === '沈阳'"
                  class="travel-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 21h18" />
                  <path d="M5 21V9l7-5 7 5v12" />
                  <path d="M9 21v-6h6v6" />
                </svg>
                <svg
                  v-else-if="city.name === '丹东'"
                  class="travel-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2 16c2.5-3 5.5-5 10-5s7.5 2 10 5" />
                  <path d="M6 16v-3.2M12 16v-5M18 16v-3.2" />
                  <path d="M2 20c2-1 4-1 6 0s4 1 6 0 4-1 6 0" />
                </svg>
                <svg
                  v-else
                  class="travel-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
                  <path d="M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
                  <circle cx="17" cy="6" r="2.5" />
                </svg>
              </span>
              <span class="meta-pill meta-pill--soft">{{ city.tag }}</span>
            </div>

            <h3>{{ city.name }}</h3>
            <p class="city-card__summary">{{ city.summary }}</p>

            <div class="city-card__chips">
              <span
                v-for="spot in city.spots.slice(0, 4)"
                :key="spot"
                class="city-chip"
              >
                {{ spot }}
              </span>
            </div>

            <div class="city-card__footer">
              <span>必吃：{{ city.foods.slice(0, 3).join(" · ") }}</span>
              <i aria-hidden="true">→</i>
            </div>
          </a>
        </div>
      </section>

      <!-- 六日日程速览 -->
      <section class="travel-section">
        <div class="travel-section__head">
          <div>
            <h2>六日行程一览</h2>
            <p>每天一条清晰动线，点击任意一天直接跳转对应详细攻略</p>
          </div>
          <a :href="trip.itineraryLink" class="inline-link">打开完整攻略 →</a>
        </div>

        <div class="day-grid">
          <a
            v-for="day in trip.days"
            :key="day.day"
            :href="day.anchor"
            class="day-card"
          >
            <div class="day-card__top">
              <span class="day-badge">{{ day.day }}</span>
              <span class="day-date">{{ day.date }}</span>
            </div>
            <h3>{{ day.title }}</h3>
            <p>{{ day.highlights }}</p>
            <span class="day-transport">{{ day.transport }}</span>
          </a>
        </div>
      </section>

      <!-- 出发准备快捷栏 -->
      <section class="travel-section">
        <div class="checklist-callout">
          <div class="checklist-callout__left">
            <span class="card-icon card-icon--teal">
              <svg
                class="travel-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
                <path d="m8.5 12.2 2.4 2.4 4.8-5.2" />
              </svg>
            </span>
            <div>
              <h2>旅行准备清单 · 支持实时勾选保存</h2>
              <p>
                涵盖证件、电子设备、8月底东北衣物、防晒洗漱、药品、App 准备与出发前一天检查，勾选状态自动同步保存。
              </p>
            </div>
          </div>

          <a :href="trip.checklistLink" class="travel-btn travel-btn--primary">
            打开准备清单 →
          </a>
        </div>
      </section>
    </div>
  </div>
</template>
