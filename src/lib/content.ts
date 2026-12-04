/**
 * The ONLY place that reads content.
 *
 * Today it reads the local files in src/content. When you move to a CMS,
 * rewrite these functions to fetch from it and keep their return types —
 * nothing else in the app needs to change.
 */
import { categories } from "@/content/categories";
import { feastDates, feasts } from "@/content/feasts";
import { feastDetails } from "@/content/feast-details";
import { monthThemes } from "@/content/month-themes";
import type {
  DetailBlock,
  Feast,
  FeastCategory,
  FeastDate,
  ISODate,
  Locale,
  MonthTheme,
} from "@/content/types";

/** Everything the calendar needs about one feast date, in one language. */
export interface CalendarEvent {
  id: string;
  slug: string;
  name: string;
  short: string;
  /** False for days that only have a name (no feast page to open). */
  hasPage: boolean;
  /** The feast whose page this day links to (itself, unless it repeats another feast). */
  pageSlug: string;
  start: ISODate;
  end: ISODate;
  eveLiturgy: boolean;
  category: LocalizedCategory;
}

export interface LocalizedCategory {
  id: string;
  name: string;
  color: string;
}

function localizeCategory(c: FeastCategory, locale: Locale): LocalizedCategory {
  return { id: c.id, name: c.name[locale], color: c.color };
}

function toEvent(d: FeastDate, locale: Locale): CalendarEvent | null {
  const f = feasts.find((x) => x.slug === d.feastSlug);
  const c = f && categories.find((x) => x.id === f.categoryId);
  if (!f || !c) return null;
  const target = (f.pageOf && feasts.find((x) => x.slug === f.pageOf)) || f;
  return {
    id: `${d.feastSlug}-${d.start}`,
    slug: f.slug,
    name: f.name[locale],
    short: f.short[locale],
    hasPage: target.long[locale].length > 0,
    pageSlug: target.slug,
    start: d.start,
    end: d.end,
    eveLiturgy: !!d.eveLiturgy,
    category: localizeCategory(c, locale),
  };
}

const categoryRank = (id: string) => categories.findIndex((c) => c.id === id);

/** Events that overlap [from, to] (inclusive), sorted by start date. */
export function getEventsBetween(
  from: ISODate,
  to: ISODate,
  locale: Locale,
): CalendarEvent[] {
  return feastDates
    .filter((d) => d.start <= to && d.end >= from)
    .map((d) => toEvent(d, locale))
    .filter((e): e is CalendarEvent => e !== null)
    .sort(
      (a, b) =>
        a.start.localeCompare(b.start) ||
        b.end.localeCompare(a.end) ||
        categoryRank(a.category.id) - categoryRank(b.category.id),
    );
}

export function getCategories(locale: Locale): LocalizedCategory[] {
  return categories.map((c) => localizeCategory(c, locale));
}

export function getMonthTheme(month: number): MonthTheme {
  return monthThemes[month - 1];
}

export function getFeast(slug: string): Feast | undefined {
  return feasts.find((f) => f.slug === slug);
}

export function getCategory(id: string): FeastCategory | undefined {
  return categories.find((c) => c.id === id);
}

export function getFeastDetails(slug: string, locale: Locale): DetailBlock[] | undefined {
  return feastDetails[slug]?.[locale];
}

export function getDatesOf(slug: string): FeastDate[] {
  return feastDates
    .filter((d) => d.feastSlug === slug)
    .sort((a, b) => a.start.localeCompare(b.start));
}

/** One feast on one day, with every category it belongs to. */
export interface EventGroup {
  event: CalendarEvent;
  categories: LocalizedCategory[];
}

/**
 * Joins entries that are the same feast (same article, same dates) filed under
 * several categories, so it is shown once with all its categories.
 */
export function groupEvents(events: CalendarEvent[]): EventGroup[] {
  const groups = new Map<string, EventGroup>();
  for (const event of events) {
    const key = event.hasPage ? `${event.pageSlug}|${event.start}|${event.end}` : event.id;
    const group = groups.get(key);
    if (group) group.categories.push(event.category);
    else groups.set(key, { event, categories: [event.category] });
  }
  return [...groups.values()];
}
