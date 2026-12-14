<script setup lang="ts">
import { northeastTrip } from "../../trips";

const trip = northeastTrip;
</script>

<template>
  <div class="trip-overview">
    <div class="trip-back-row">
      <a href="/" class="trip-back-link">← 返回旅行首页</a>
    </div>

    <section class="trip-hero">
      <div class="trip-hero__grid">
        <div class="trip-hero__main">
          <div class="trip-hero__meta">
            <span class="trip-kicker">{{ trip.badge }}</span>
            <span class="meta-pill meta-pill--soft">{{ trip.dates }}</span>
          </div>
          <h1>{{ trip.title }}</h1>
          <p class="trip-lead">{{ trip.subtitle }}</p>

          <div class="route-strip">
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

          <div class="trip-actions">
            <a
              :href="trip.itineraryLink"
              class="travel-btn travel-btn--primary travel-btn--lg"
            >
              阅读 6日5晚攻略 →
            </a>
            <a
              :href="trip.checklistLink"
              class="travel-btn travel-btn--secondary travel-btn--lg"
            >
              打开出发准备清单
            </a>
          </div>
        </div>

        <div class="trip-hero__image">
          <img :src="trip.coverImage" :alt="trip.coverAlt" />
        </div>
      </div>

      <div class="trip-stats">
        <div>
          <strong>{{ trip.duration }}</strong>
          <span>完整行程</span>
        </div>
        <div>
          <strong>{{ trip.cities.length }} 座城市</strong>
          <span>沈阳 · 丹东 · 大连</span>
        </div>
        <div>
          <strong>飞机 + 高铁</strong>
          <span>轻松换乘节奏</span>
        </div>
        <div>
          <strong>8.25 – 8.30</strong>
          <span>夏末清爽气候</span>
        </div>
      </div>
    </section>

    <section class="trip-quick-docs">
      <a :href="trip.itineraryLink" class="trip-doc-card">
        <span class="card-icon card-icon--blue">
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
            <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21 3 6" />
            <line x1="9" y1="3" x2="9" y2="18" />
            <line x1="15" y1="6" x2="15" y2="21" />
          </svg>
        </span>
        <div class="trip-doc-card__body">
          <h2>6日5晚旅行攻略</h2>
          <p>按天拆解交通时间、游玩动线、景点重点与三城住宿美食推荐</p>
        </div>
        <span class="trip-doc-card__arrow" aria-hidden="true">→</span>
      </a>

      <a :href="trip.checklistLink" class="trip-doc-card">
        <span class="card-icon card-icon--teal">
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
            <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
            <path d="m8.5 12.2 2.4 2.4 4.8-5.2" />
          </svg>
        </span>
        <div class="trip-doc-card__body">
          <h2>旅行准备清单</h2>
          <p>11 大分类出发检查单，支持逐项勾选、进度统计与自动云端保存</p>
        </div>
        <span class="trip-doc-card__arrow" aria-hidden="true">→</span>
      </a>
    </section>

    <section class="travel-section">
      <div class="travel-section__head">
        <div>
          <h2>每日行程路线</h2>
          <p>快速预览 6 天安排，点击直达对应日期详情</p>
        </div>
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

    <section class="travel-section travel-two-col">
      <div class="travel-panel">
        <div class="travel-panel__head">
          <h2>三城住宿方位</h2>
          <p>优先选择交通顺畅、夜景便利的核心片区</p>
        </div>
        <div class="travel-info-list">
          <div v-for="city in trip.cities" :key="city.name" class="travel-info-row">
            <span class="meta-pill">{{ city.name }}</span>
            <strong>{{ city.stayArea }}</strong>
          </div>
        </div>
      </div>

      <div class="travel-panel">
        <div class="travel-panel__head">
          <h2>三城必吃美食</h2>
          <p>地道特色菜与海鲜夜市一站打卡</p>
        </div>
        <div class="travel-info-list">
          <div v-for="city in trip.cities" :key="city.name" class="travel-info-row">
            <span class="meta-pill meta-pill--soft">{{ city.name }}</span>
            <span>{{ city.foods.join(" · ") }}</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
