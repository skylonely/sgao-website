<script setup lang="ts">
import { useSidebar } from "vitepress/theme";

const { hasSidebar } = useSidebar();
</script>

<template>
  <footer v-if="!hasSidebar" class="docs-footer">
    <div class="docs-footer__inner">
      <span>SGAO Docs · 个人知识库与技术实践沉淀</span>
      <div class="docs-footer__links">
        <a href="https://sgao.cc" rel="noopener">主站</a>
        <a href="https://tools.sgao.cc" rel="noopener">工具箱</a>
        <a href="https://todo.sgao.cc" rel="noopener">轻清单</a>
        <a href="https://notes.sgao.cc" rel="noopener">随手记</a>
        <a href="https://travel.sgao.cc" rel="noopener">旅行站</a>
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
