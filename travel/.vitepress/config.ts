import { defineConfig } from "vitepress";

export default defineConfig({
  srcDir: "../docs/travel",
  title: "SGAO Travel",
  titleTemplate: ":title · SGAO 旅行志",
  description: "SGAO 的旅行计划、行程攻略与出发清单",
  lang: "zh-CN",
  cleanUrls: true,
  head: [
    ["link", { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    ["meta", { name: "theme-color", content: "#f6f8fc" }],
  ],
  themeConfig: {
    siteTitle: "SGAO<b>Travel</b>",
    nav: [
      { text: "旅行首页", link: "/" },
      { text: "东北六日行", link: "/shenyang-dandong-dalian/" },
      { text: "6日攻略", link: "/shenyang-dandong-dalian/itinerary" },
      { text: "准备清单", link: "/shenyang-dandong-dalian/checklist" },
      {
        text: "SGAO 生态",
        items: [
          { text: "主站 · 拾光导航", link: "https://sgao.cc" },
          { text: "工具箱 · Tools", link: "https://tools.sgao.cc" },
          { text: "轻清单 · Todo", link: "https://todo.sgao.cc" },
          { text: "知识库 · Docs", link: "https://docs.sgao.cc" },
          { text: "随手记 · Notes", link: "https://notes.sgao.cc" },
          { text: "图片中心 · Images", link: "https://img.sgao.cc/admin/" },
        ],
      },
    ],
    search: {
      provider: "local",
      options: {
        translations: {
          button: {
            buttonText: "搜索行程",
            buttonAriaLabel: "搜索行程与清单",
          },
          modal: {
            displayDetails: "显示详细列表",
            resetButtonTitle: "清除查询条件",
            backButtonTitle: "关闭搜索",
            noResultsText: "未找到相关行程或清单项",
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
      prev: "上一页",
      next: "下一页",
    },
    darkModeSwitchLabel: "深浅主题",
    lightModeSwitchTitle: "切换到浅色模式",
    darkModeSwitchTitle: "切换到深色模式",
    sidebarMenuLabel: "行程目录",
    returnToTopLabel: "返回顶部",
    sidebar: {
      "/shenyang-dandong-dalian/": [
        {
          text: "沈阳 · 丹东 · 大连",
          collapsed: false,
          items: [
            {
              text: "旅行概览",
              link: "/shenyang-dandong-dalian/",
            },
            {
              text: "6日5晚旅行攻略",
              link: "/shenyang-dandong-dalian/itinerary",
            },
            {
              text: "旅行准备清单",
              link: "/shenyang-dandong-dalian/checklist",
            },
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
});
