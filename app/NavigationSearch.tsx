import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "./NavIcon";

export type SearchEngine = "local" | "baidu" | "bing" | "google";

const engineMap: Record<
  SearchEngine,
  { label: string; short: string; url?: string }
> = {
  local: { label: "站内搜索", short: "本站" },
  baidu: {
    label: "百度搜索",
    short: "百度",
    url: "https://www.baidu.com/s?wd=",
  },
  bing: {
    label: "Bing 搜索",
    short: "Bing",
    url: "https://www.bing.com/search?q=",
  },
  google: {
    label: "Google 搜索",
    short: "Google",
    url: "https://www.google.com/search?q=",
  },
};

export default function NavigationSearch({ engine, query, onChange, onSearch, shortcutsEnabled }: {
  engine: SearchEngine;
  query: string;
  onChange: (engine: SearchEngine, query: string) => void;
  onSearch: () => void;
  shortcutsEnabled: boolean;
}) {
  const [engineOpen, setEngineOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!shortcutsEnabled) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.isComposing) return;
      if (event.key === "Escape" && engineOpen) {
        setEngineOpen(false);
        triggerRef.current?.focus();
      }
      const slash = event.key === "/" && !(event.target as HTMLElement).matches("input, textarea, select, [contenteditable]");
      if (slash || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")) {
        event.preventDefault();
        searchRef.current?.focus({ preventScroll: true });
        window.scrollTo({ top: 0 });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [engineOpen, shortcutsEnabled]);

  useEffect(() => {
    if (!engineOpen) return;
    const dismiss = (event: Event) => {
      if (!pickerRef.current?.contains(event.target as Node)) setEngineOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [engineOpen]);

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      searchRef.current?.focus();
      return;
    }
    if (engineMap[engine].url) {
      window.open(
        `${engineMap[engine].url}${encodeURIComponent(trimmed)}`,
        "_blank",
        "noopener,noreferrer",
      );
    } else {
      onSearch();
    }
  }

  return (
    <>
      <form className="search-box" role="search" onSubmit={handleSearch}>
        <div className="engine-picker" ref={pickerRef}>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setEngineOpen(!engineOpen)}
            aria-expanded={engineOpen}
          >
            <Icon name="globe" size={19} />
            {engineMap[engine].short}
            <Icon name="down" size={15} />
          </button>
          {engineOpen && (
            <div className="engine-menu">
              {(Object.keys(engineMap) as SearchEngine[]).map((key) => (
                <button
                  type="button"
                  key={key}
                  className={engine === key ? "selected" : ""}
                  onClick={() => {
                    onChange(key, query);
                    setEngineOpen(false);
                    searchRef.current?.focus();
                  }}
                >
                  <span>{engineMap[key].short.slice(0, 1)}</span>
                  <div>
                    <strong>{engineMap[key].label}</strong>
                    <small>
                      {key === "local" ? "搜索网站与 Todo" : "打开新窗口搜索"}
                    </small>
                  </div>
                  {engine === key && <i>✓</i>}
                </button>
              ))}
            </div>
          )}
        </div>
        <input
          ref={searchRef}
          value={query}
          onChange={(event) => onChange(engine, event.target.value)}
          placeholder={
            engine === "local"
              ? "搜索网站、Todo 清单或待办…"
              : `使用 ${engineMap[engine].label}...`
          }
          aria-label="搜索"
        />
        {query ? (
          <button type="button" className="clear-search" aria-label="清空搜索"
            onClick={() => { onChange(engine, ""); searchRef.current?.focus(); }}>
            <Icon name="close" size={17} />
          </button>
        ) : <kbd>⌘ K</kbd>}
        <button className="search-submit" aria-label="开始搜索">
          <Icon name="search" size={24} />
        </button>
      </form>

      <div className="hot-searches">
        <span><Icon name="trending" size={17} />热门搜索</span>
        {["GitHub", "图片", "设计", "翻译", "小说"].map((item) => (
          <button
            key={item}
            onClick={() => {
              onChange("local", item);
              onSearch();
            }}
          >
            {item}
          </button>
        ))}
      </div>
    </>
  );
}
