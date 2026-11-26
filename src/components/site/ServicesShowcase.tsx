import { AnimatePresence, motion } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
} from "react";
import { useTranslation } from "react-i18next";
import { useGoogleAnalytics } from "tanstack-router-ga4";
import {
  AdvisoryFigure,
  AiFigure,
  AutomationFigure,
  GrowFigure,
  MvpFigure,
  ProductFigure,
} from "~/components/site/figures";
import { selectContactTopic } from "~/lib/contact-schema";

export const SERVICE_SELECT_EVENT = "services:select";

/** Jump to the services section with a given tab open (used by hero links). */
export function selectService(topic: ServiceTopic) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<ServiceTopic>(SERVICE_SELECT_EVENT, { detail: topic }));
  document.getElementById("services")?.scrollIntoView({ behavior: "smooth", block: "start" });
}
import { cn } from "~/lib/utils";

export type ServiceTopic = "mvp" | "product" | "automation" | "ai" | "grow" | "advisory";

const SERVICES: Array<{ topic: ServiceTopic; Figure: ComponentType; kind?: "build" | "grow" }> = [
  { topic: "mvp", Figure: MvpFigure, kind: "build" },
  { topic: "product", Figure: ProductFigure, kind: "build" },
  { topic: "automation", Figure: AutomationFigure, kind: "build" },
  { topic: "ai", Figure: AiFigure, kind: "build" },
  { topic: "grow", Figure: GrowFigure, kind: "grow" },
  { topic: "advisory", Figure: AdvisoryFigure },
];

/** APG tabs: one tablist, vertical on lg, horizontal scroll row below. */
export function ServicesShowcase() {
  const { t } = useTranslation("home");
  const ga = useGoogleAnalytics();
  const [selected, setSelected] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const { topic, Figure } = SERVICES[selected];

  useEffect(() => {
    const onSelect = (e: Event) => {
      const i = SERVICES.findIndex((s) => s.topic === (e as CustomEvent<ServiceTopic>).detail);
      if (i >= 0) setSelected(i);
    };
    window.addEventListener(SERVICE_SELECT_EVENT, onSelect);
    return () => window.removeEventListener(SERVICE_SELECT_EVENT, onSelect);
  }, []);

  const select = (i: number) => {
    setSelected(i);
    tabs.current[i]?.focus();
    tabs.current[i]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const last = SERVICES.length - 1;
    const next: Record<string, number> = {
      ArrowDown: selected === last ? 0 : selected + 1,
      ArrowRight: selected === last ? 0 : selected + 1,
      ArrowUp: selected === 0 ? last : selected - 1,
      ArrowLeft: selected === 0 ? last : selected - 1,
      Home: 0,
      End: last,
    };
    if (e.key in next) {
      e.preventDefault();
      select(next[e.key]);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-6">
        <div
          role="tablist"
          aria-label={t("sections.services")}
          onKeyDown={onKeyDown}
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:col-span-5 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0"
        >
          {SERVICES.map((s, i) => {
            const isSelected = i === selected;
            return (
              <button
                key={s.topic}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                id={`service-tab-${s.topic}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="service-panel"
                aria-labelledby={`service-title-${s.topic}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setSelected(i)}
                className={cn(
                  "shrink-0 cursor-pointer text-left transition-[background-color,box-shadow] duration-150",
                  "rounded-full px-4 py-2.5 lg:rounded-[18px] lg:px-5 lg:py-4",
                  isSelected
                    ? "bg-card shadow-[var(--core-highlight),0_0_0_1px_var(--line-soft),var(--shadow-soft)]"
                    : "shadow-[inset_0_0_0_1px_var(--line-soft)] hover:bg-fg/[0.03] lg:shadow-none",
                )}
              >
                <span
                  id={`service-title-${s.topic}`}
                  className={cn(
                    "block whitespace-nowrap text-[15px] font-semibold tracking-[-0.01em] lg:text-[18px]",
                    isSelected ? "text-fg" : "text-fg-muted",
                  )}
                >
                  {/* inside the title span, so the tag is part of the tab name */}
                  {s.kind && (
                    <span
                      className={cn(
                        "mr-1 inline-block rounded-md px-1.5 py-0.5 align-middle font-mono text-[11px] font-medium uppercase tracking-wider",
                        s.kind === "grow" ? "bg-grow-soft text-grow-text" : "bg-accent/15 text-accent",
                      )}
                    >
                      {t(`tags.${s.kind}`)}
                    </span>
                  )}
                  {s.kind && " "}
                  {t(`services.${s.topic}.title`)}
                </span>
                <span className="mt-1.5 hidden max-w-[44ch] text-[15px] leading-6 text-fg-muted lg:block">
                  {t(`services.${s.topic}.description`)}
                </span>
              </button>
            );
          })}
        </div>

        <div
          id="service-panel"
          role="tabpanel"
          aria-labelledby={`service-tab-${topic}`}
          className="lg:col-span-7"
        >
          <div className="lg:sticky lg:top-28">
            <div className="shell">
              <div className="core relative h-[260px] overflow-hidden sm:h-[340px] lg:h-auto">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={topic}
                    className="absolute inset-0 lg:static"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                  >
                    <Figure />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <div className="mt-5 flex flex-col gap-4 px-1">
              <p className="max-w-[48ch] text-[15px] leading-6 text-fg-muted lg:hidden">
                {t(`services.${topic}.description`)}
              </p>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <ul
                  aria-label={t("services.deliverablesLabel")}
                  className="flex flex-wrap gap-2"
                >
                  {(
                    t(`services.${topic}.deliverables`, {
                      returnObjects: true,
                    }) as string[]
                  ).map((item) => (
                    <li
                      key={item}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-surface px-3 text-[13px] text-fg shadow-[0_0_0_1px_var(--line-soft)]"
                    >
                      <span
                        aria-hidden="true"
                        className="text-[11px] text-accent"
                      >
                        ✓
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    ga.event("select_content", {
                      content_type: "service_card",
                      item_id: topic,
                    });
                    selectContactTopic(topic === "grow" ? "retainer" : topic);
                  }}
                  className="link-underline shrink-0 self-start text-[15px] font-medium text-fg sm:self-center"
                >
                  {t("cards.cta")} <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
