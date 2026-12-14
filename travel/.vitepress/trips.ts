export interface CityHighlight {
  name: string;
  tag: string;
  tone: "indigo" | "teal" | "blue";
  summary: string;
  spots: string[];
  foods: string[];
  stayArea: string;
  link: string;
}

export interface DayPlan {
  day: string;
  date: string;
  title: string;
  transport: string;
  highlights: string;
  anchor: string;
}

export interface TripRecord {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  dates: string;
  duration: string;
  route: string;
  transport: string;
  coverImage: string;
  coverAlt: string;
  overviewLink: string;
  itineraryLink: string;
  checklistLink: string;
  cities: CityHighlight[];
  days: DayPlan[];
}

export const northeastTrip: TripRecord = {
  id: "shenyang-dandong-dalian",
  badge: "TRIP 01 · 东北经典环线",
  title: "沈阳 · 丹东 · 大连",
  subtitle: "历史文化 → 边境风光 → 海滨城市，不赶路、重体验的六日五晚轻旅行",
  dates: "8月25日（周二）～ 8月30日（周日）",
  duration: "6 天 5 晚",
  route: "常州 → 沈阳 → 丹东 → 大连 → 常州",
  transport: "往返飞机 + 城际高铁",
  coverImage: "https://img.sgao.cc/travel/travel_shenyang_1.png",
  coverAlt: "沈阳、丹东、大连旅行路线图",
  overviewLink: "/shenyang-dandong-dalian/",
  itineraryLink: "/shenyang-dandong-dalian/itinerary",
  checklistLink: "/shenyang-dandong-dalian/checklist",
  cities: [
    {
      name: "沈阳",
      tag: "历史文化",
      tone: "indigo",
      summary:
        "从近代历史到城市街巷，串起博物馆、故宫、帅府、西塔与中街夜景。",
      spots: ["九一八历史博物馆", "沈阳故宫", "张氏帅府", "辽宁省博物馆", "西塔", "中街"],
      foods: ["老边饺子", "李连贵熏肉大饼", "西塔冷面", "东北烧烤"],
      stayArea: "青年南大街奥体中心附近",
      link: "/shenyang-dandong-dalian/itinerary#day-2-8月26日-周三",
    },
    {
      name: "丹东",
      tag: "边境江景",
      tone: "teal",
      summary:
        "沿鸭绿江看断桥、乘江上游船、逛安东老街，在边境小城放慢旅行节奏。",
      spots: ["鸭绿江断桥", "鸭绿江游船", "安东老街", "抗美援朝纪念馆", "虎山长城"],
      foods: ["黄蚬子", "海鲜烧烤", "朝鲜冷面"],
      stayArea: "鸭绿江断桥附近",
      link: "/shenyang-dandong-dalian/itinerary#day-3-8月27日-周四",
    },
    {
      name: "大连",
      tag: "海滨夜色",
      tone: "blue",
      summary:
        "从东港音乐喷泉与东方水城出发，沿棒棰岛、北大桥、燕窝岭走到星海广场。",
      spots: ["东港音乐喷泉", "东方水城", "棒棰岛", "老虎滩", "北大桥", "星海广场"],
      foods: ["虾爬子", "海胆", "扇贝", "海螺", "焖子"],
      stayArea: "东港音乐喷泉广场附近",
      link: "/shenyang-dandong-dalian/itinerary#day-5-8月29日-周六",
    },
  ],
  days: [
    {
      day: "Day 1",
      date: "8月25日 · 周二",
      title: "常州 → 沈阳",
      transport: "飞机约 2 小时",
      highlights: "常州奔牛机场晚班出发，凌晨抵达沈阳，入住奥体中心附近酒店",
      anchor: "/shenyang-dandong-dalian/itinerary#day-1-8月25日-周二",
    },
    {
      day: "Day 2",
      date: "8月26日 · 周三",
      title: "沈阳历史文化一日游",
      transport: "市内步行 + 网约车",
      highlights: "九一八历史博物馆 → 沈阳故宫 → 张氏帅府 → 西塔风情街 → 中街夜景",
      anchor: "/shenyang-dandong-dalian/itinerary#day-2-8月26日-周三",
    },
    {
      day: "Day 3",
      date: "8月27日 · 周四",
      title: "沈阳 → 丹东",
      transport: "高铁约 1.5 小时",
      highlights: "上午辽宁省博物馆，午后高铁赴丹东，看鸭绿江断桥、乘游船、逛安东老街",
      anchor: "/shenyang-dandong-dalian/itinerary#day-3-8月27日-周四",
    },
    {
      day: "Day 4",
      date: "8月28日 · 周五",
      title: "丹东 → 大连",
      transport: "高铁约 2 小时",
      highlights: "上午抗美援朝纪念馆与虎山长城，下午抵大连，夜游东方水城与东港喷泉",
      anchor: "/shenyang-dandong-dalian/itinerary#day-4-8月28日-周五",
    },
    {
      day: "Day 5",
      date: "8月29日 · 周六",
      title: "大连滨海经典路线",
      transport: "滨海环线",
      highlights: "东港 → 棒棰岛 → 老虎滩 → 北大桥 → 燕窝岭 → 星海广场 → 东港夜景",
      anchor: "/shenyang-dandong-dalian/itinerary#day-5-8月29日-周六",
    },
    {
      day: "Day 6",
      date: "8月30日 · 周日",
      title: "大连 → 常州",
      transport: "返程航班",
      highlights: "上午可选中山广场与俄罗斯风情街或海之韵公园，随后前往机场返程",
      anchor: "/shenyang-dandong-dalian/itinerary#day-6-8月30日-周日",
    },
  ],
};
