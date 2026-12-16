<script setup lang="ts">
import { useSidebar } from "vitepress/theme";

const { hasSidebar } = useSidebar();
</script>

<template>
  <footer v-if="!hasSidebar" class="travel-footer">
    <div class="travel-footer__inner">
      <span>SGAO Travel · 一路走，一路记录</span>
      <div class="travel-footer__links">
        <a href="https://sgao.cc" rel="noopener">主站</a>
        <a href="https://tools.sgao.cc" rel="noopener">工具箱</a>
        <a href="https://todo.sgao.cc" rel="noopener">轻清单</a>
        <a href="https://docs.sgao.cc" rel="noopener">知识库</a>
        <a href="https://notes.sgao.cc" rel="noopener">随手记</a>
        <a href="https://img.sgao.cc/admin/" rel="noopener">图片中心</a>
        <a
          href="https://github.com/skylonely/sgao-website"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>
      </div>
    </div>
  </footer>
</template>
