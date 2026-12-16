import { defineConfig } from "vitepress";
import { withMermaid } from "vitepress-plugin-mermaid";
import {
  cloudflareBook,
  cloudNativeBook,
  createBookSidebar,
  gitBook,
  systemArchitectBook,
} from "./book-modules";

export default withMermaid(
  defineConfig({
    title: "SGAO Docs",
    titleTemplate: ":title · SGAO 知识库",
    description: "SGAO 平台架构、开发工具、云原生、软考架构师与 Cloudflare 实践知识库",
    lang: "zh-CN",
    srcExclude: ["travel/**"],
    head: [
      ["link", { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
      ["meta", { name: "theme-color", content: "#f6f8fc" }],
    ],
    themeConfig: {
      siteTitle: "SGAO<b>Docs</b>",
      nav: [
        { text: "首页", link: "/" },
        {
          text: "系列专栏",
          items: [
            { text: "系统架构设计师（软考）", link: "/ruankao/system-architect/" },
            { text: "Docker + Kubernetes 云原生", link: "/cloud-native/" },
            { text: "Git 完整专栏", link: "/git/" },
            { text: "Cloudflare 实战专题", link: "/cloudflare/" },
          ],
        },
        { text: "平台架构", link: "/guide/platform-architecture" },
        { text: "AI 基础", link: "/ai/" },
        {
          text: "文档规范",
          items: [
            { text: "文档写作规范", link: "/guide/writing-standard" },
            { text: "Book Module 规范", link: "/guide/book-module-standard" },
          ],
        },
        {
          text: "SGAO 生态",
          items: [
            { text: "主站 · 拾光导航", link: "https://sgao.cc" },
            { text: "工具箱 · Tools", link: "https://tools.sgao.cc" },
            { text: "轻清单 · Todo", link: "https://todo.sgao.cc" },
            { text: "随手记 · Notes", link: "https://notes.sgao.cc" },
            { text: "旅行站 · Travel", link: "https://travel.sgao.cc" },
            { text: "图片中心 · Images", link: "https://img.sgao.cc/admin/" },
          ],
        },
      ],

      search: {
        provider: "local",
        options: {
          translations: {
            button: {
              buttonText: "搜索文档",
              buttonAriaLabel: "搜索文档",
            },
            modal: {
              displayDetails: "显示详细列表",
              resetButtonTitle: "清除查询条件",
              backButtonTitle: "关闭搜索",
              noResultsText: "未找到相关文档",
              footer: {
                selectText: "选择",
                selectKeyAriaLabel: "回车键",
                navigateText: "切换",
                navigateUpKeyAriaLabel: "向上箭头",
                navigateDownKeyAriaLabel: "向下箭头",
                closeText: "关闭",
                closeKeyAriaLabel: "ESC 键",
              },
            },
          },
        },
      },

      outline: {
        level: [2, 3],
        label: "本页目录",
      },

      docFooter: {
        prev: "上一篇",
        next: "下一篇",
      },

      darkModeSwitchLabel: "深浅主题",
      lightModeSwitchTitle: "切换到浅色模式",
      darkModeSwitchTitle: "切换到深色模式",
      sidebarMenuLabel: "章节目录",
      returnToTopLabel: "返回顶部",
      lastUpdatedText: "最后更新",

      sidebar: {
        "/git/": createBookSidebar(gitBook),
        "/ruankao/system-architect/": createBookSidebar(systemArchitectBook),
        "/cloudflare/": createBookSidebar(cloudflareBook),
        "/cloud-native/": createBookSidebar(cloudNativeBook),
        "/": [
          {
            text: "平台与规范",
            collapsed: false,
            items: [
              {
                text: "SGAO Platform 架构",
                link: "/guide/platform-architecture",
              },
              { text: "文档写作规范", link: "/guide/writing-standard" },
              { text: "Book Module 规范", link: "/guide/book-module-standard" },
            ],
          },
          {
            text: "AI 基础",
            link: "/ai/",
            collapsed: false,
            items: [
              {
                text: "API、CLI、Prompt、MCP、Skill 与 Agent",
                link: "/ai/api-cli-prompt-mcp-skill-agent",
              },
            ],
          },
          {
            text: "系列专栏入口",
            collapsed: false,
            items: [
              { text: "系统架构设计师", link: "/ruankao/system-architect/" },
              { text: "Docker + Kubernetes 云原生", link: "/cloud-native/" },
              { text: "Git 完整专栏", link: "/git/" },
              { text: "Cloudflare 实战专题", link: "/cloudflare/" },
            ],
          },
        ],
      },

      socialLinks: [
        {
          icon: "github",
          link: "https://github.com/skylonely/sgao-website",
        },
      ],
    },
  }),
);
