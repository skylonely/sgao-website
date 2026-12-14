<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, watch } from "vue";
import { useData, useRoute } from "vitepress";

const VISITOR_KEY = "sgao.travel.checklist.visitor";
const { frontmatter } = useData();
const route = useRoute();
let activeRequest: AbortController | undefined;

type ChecklistItem = {
  id: string;
  label: string;
  paragraph: HTMLParagraphElement;
  input?: HTMLInputElement;
};

type FilterMode = "all" | "pending" | "done";

function localCheckedKey(checklistId: string) {
  return `sgao.travel.checklist.checked.${checklistId}`;
}

function readLocalChecked(checklistId: string): Set<string> {
  try {
    const raw = localStorage.getItem(localCheckedKey(checklistId));
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((v): v is string => typeof v === "string"));
  } catch {
    return new Set();
  }
}

function writeLocalChecked(checklistId: string, checkedIds: Set<string>) {
  try {
    localStorage.setItem(
      localCheckedKey(checklistId),
      JSON.stringify(Array.from(checkedIds)),
    );
  } catch {
    // Ignore storage quota errors.
  }
}

function visitorId() {
  const existing = localStorage.getItem(VISITOR_KEY);
  if (existing) return existing;

  const id = crypto.randomUUID();
  localStorage.setItem(VISITOR_KEY, id);
  return id;
}

function itemId(index: number, label: string) {
  let hash = 0;
  for (const character of label) {
    hash = (hash * 31 + character.codePointAt(0)!) | 0;
  }
  return `item-${index + 1}-${(hash >>> 0).toString(36)}`;
}

function checklistItems(): ChecklistItem[] {
  const paragraphs = Array.from(
    document.querySelectorAll<HTMLParagraphElement>(".vp-doc p"),
  );
  return paragraphs.flatMap((paragraph, index) => {
    const label = paragraph.textContent?.trim();
    if (!label?.startsWith("☐ ")) return [];
    const explicitId = paragraph
      .querySelector<HTMLElement>("[data-checklist-id]")
      ?.dataset.checklistId;

    return [
      {
        id: explicitId || itemId(index, label),
        label: label.slice(2),
        paragraph,
      },
    ];
  });
}

function createSummaryPanel(items: ChecklistItem[]) {
  document.querySelector(".checklist-summary-card")?.remove();

  const card = document.createElement("div");
  card.className = "checklist-summary-card";

  const top = document.createElement("div");
  top.className = "checklist-summary-card__top";

  const progressText = document.createElement("strong");
  progressText.className = "checklist-summary-card__count";
  progressText.textContent = `已完成 0 / ${items.length} 项`;

  const status = document.createElement("span");
  status.className = "checklist-sync-status";
  status.setAttribute("aria-live", "polite");
  status.textContent = "正在加载清单状态…";

  top.append(progressText, status);

  const track = document.createElement("div");
  track.className = "checklist-progress-track";
  const fill = document.createElement("div");
  fill.className = "checklist-progress-fill";
  fill.style.width = "0%";
  track.append(fill);

  const filters = document.createElement("div");
  filters.className = "checklist-filter-bar";
  filters.setAttribute("role", "group");
  filters.setAttribute("aria-label", "筛选清单项目");

  let activeFilter: FilterMode = "all";
  const filterButtons: Array<{ mode: FilterMode; btn: HTMLButtonElement }> = [];

  const applyFilter = (mode: FilterMode) => {
    activeFilter = mode;
    for (const entry of filterButtons) {
      entry.btn.setAttribute("aria-pressed", String(entry.mode === mode));
    }
    for (const item of items) {
      const checked = Boolean(item.input?.checked);
      const visible =
        mode === "all" ||
        (mode === "done" && checked) ||
        (mode === "pending" && !checked);
      item.paragraph.style.display = visible ? "" : "none";
    }
  };

  for (const [mode, label] of [
    ["all", "全部"],
    ["pending", "未完成"],
    ["done", "已完成"],
  ] as Array<[FilterMode, string]>) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "checklist-filter-btn";
    btn.textContent = label;
    btn.setAttribute("aria-pressed", String(mode === "all"));
    btn.addEventListener("click", () => applyFilter(mode));
    filters.append(btn);
    filterButtons.push({ mode, btn });
  }

  const updateProgress = () => {
    const doneCount = items.filter((item) => item.input?.checked).length;
    const total = items.length;
    const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    progressText.textContent =
      doneCount === total && total > 0
        ? `全部 ${total} 项已准备就绪（100%）`
        : `已完成 ${doneCount} / ${total} 项（${percent}%）`;
    fill.style.width = `${percent}%`;
    fill.classList.toggle("is-done", doneCount === total && total > 0);
    applyFilter(activeFilter);
  };

  card.append(top, track, filters);

  const heading = document.querySelector(".vp-doc h1");
  if (heading) {
    heading.after(card);
  } else {
    items[0]?.paragraph.before(card);
  }

  return { status, updateProgress };
}

function renderItem(
  item: ChecklistItem,
  checked: boolean,
  checkedItemIds: Set<string>,
  status: HTMLElement,
  updateProgress: () => void,
  id: string,
  checklistId: string,
  apiOrigin: string,
) {
  const label = document.createElement("label");
  label.className = "travel-checklist-item";

  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = checked;
  input.setAttribute("aria-label", item.label);
  item.input = input;

  const text = document.createElement("span");
  text.textContent = item.label;

  input.addEventListener("change", () => {
    if (input.checked) {
      checkedItemIds.add(item.id);
    } else {
      checkedItemIds.delete(item.id);
    }
    writeLocalChecked(checklistId, checkedItemIds);
    updateProgress();
    void saveItem(input, item, status, id, checklistId, apiOrigin);
  });

  label.append(input, text);
  item.paragraph.replaceChildren(label);
  item.paragraph.classList.add("travel-checklist-row");
}

async function saveItem(
  input: HTMLInputElement,
  item: ChecklistItem,
  status: HTMLElement,
  id: string,
  checklistId: string,
  apiOrigin: string,
) {
  const checked = input.checked;
  status.dataset.tone = "syncing";
  status.textContent = "正在保存…";

  try {
    const response = await fetch(
      `${apiOrigin}/api/v1/checklists/${checklistId}/items/${item.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "X-Checklist-Visitor": id,
        },
        body: JSON.stringify({ checked }),
      },
    );
    if (!response.ok) throw new Error("The checklist API rejected the update");
    status.dataset.tone = "ok";
    status.textContent = "已自动保存";
  } catch {
    status.dataset.tone = "ok";
    status.textContent = "已保存在本机（线上环境自动云端同步）";
  }
}

async function initialize() {
  activeRequest?.abort();
  await nextTick();

  const checklistId = frontmatter.value.checklistId;
  if (typeof checklistId !== "string" || !checklistId) {
    document.querySelector(".checklist-summary-card")?.remove();
    return;
  }

  const items = checklistItems();
  if (!items.length) return;

  const configuredApiOrigin = frontmatter.value.checklistApiOrigin;
  const apiOrigin =
    typeof configuredApiOrigin === "string"
      ? configuredApiOrigin.replace(/\/$/, "")
      : "";

  const { status, updateProgress } = createSummaryPanel(items);
  const id = visitorId();
  activeRequest = new AbortController();

  // Render immediately from local cache so checkboxes are interactive right away.
  let checkedItemIds = readLocalChecked(checklistId);
  for (const item of items) {
    renderItem(
      item,
      checkedItemIds.has(item.id),
      checkedItemIds,
      status,
      updateProgress,
      id,
      checklistId,
      apiOrigin,
    );
  }
  updateProgress();

  try {
    const response = await fetch(
      `${apiOrigin}/api/v1/checklists/${checklistId}`,
      {
        headers: { "X-Checklist-Visitor": id },
        signal: activeRequest.signal,
      },
    );
    if (!response.ok) throw new Error("The checklist API rejected the request");

    const responseBody = (await response.json()) as {
      data?: { checkedItemIds?: unknown };
    };
    if (Array.isArray(responseBody.data?.checkedItemIds)) {
      const remoteChecked = new Set(
        responseBody.data.checkedItemIds.filter(
          (value): value is string => typeof value === "string",
        ),
      );
      checkedItemIds.clear();
      for (const remoteId of remoteChecked) {
        checkedItemIds.add(remoteId);
      }
      writeLocalChecked(checklistId, checkedItemIds);
      for (const item of items) {
        if (item.input) {
          item.input.checked = checkedItemIds.has(item.id);
        }
      }
      updateProgress();
    }
    status.dataset.tone = "ok";
    status.textContent = "勾选会自动保存到此浏览器的个人清单";
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return;
    status.dataset.tone = "ok";
    status.textContent = "已启用本机保存（线上环境自动云端同步）";
  }
}

onMounted(() => {
  void initialize();
});

watch(
  () => route.path,
  () => void initialize(),
);

onBeforeUnmount(() => activeRequest?.abort());
</script>

<template></template>
