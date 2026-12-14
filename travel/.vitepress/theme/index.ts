import { h } from "vue";
import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import ChecklistState from "./ChecklistState.vue";
import BrandMark from "./components/BrandMark.vue";
import TravelBreadcrumb from "./components/TravelBreadcrumb.vue";
import TravelFooter from "./components/TravelFooter.vue";
import TravelHome from "./components/TravelHome.vue";
import TripOverview from "./components/TripOverview.vue";
import "./style.css";

const theme: Theme = {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      "nav-bar-title-before": () => h(BrandMark),
      "doc-before": () => h(TravelBreadcrumb),
      "doc-after": () => h(ChecklistState),
      "layout-bottom": () => h(TravelFooter),
    }),
  enhanceApp({ app }) {
    app.component("TravelHome", TravelHome);
    app.component("TripOverview", TripOverview);
  },
};

export default theme;
