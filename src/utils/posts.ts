import { getEmDashCollection, getTermsForEntries } from "emdash";

export interface PostRow {
  slug: string;
  title: string;
  excerpt: string;
  content: unknown;
  date: Date | null;
  dateISO: string;
  minutes: number;
  tagSlugs: string[];
  tagsLine: string;
}

function blocksToText(content: unknown): string {
  if (!Array.isArray(content)) return "";
  const parts: string[] = [];
  for (const block of content as any[]) {
    if (block && block._type === "block" && Array.isArray(block.children)) {
      for (const child of block.children) {
        if (child && typeof child.text === "string") parts.push(child.text);
      }
    }
  }
  return parts.join(" ");
}

export function readingMinutes(content: unknown): number {
  const words = blocksToText(content).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatDateISO(value: Date | string | null | undefined): string {
  if (!value) return "";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export async function loadPosts(limit = 50) {
  const { entries, cacheHint } = await getEmDashCollection("posts", {
    status: "published",
    orderBy: { log_date: "desc" },
    limit,
  });

  let termMap = new Map<string, any[]>();
  try {
    const ids = entries.map((e: any) => e.data?.id).filter(Boolean);
    if (ids.length) termMap = (await getTermsForEntries("posts", ids, "tag")) as any;
  } catch {
    termMap = new Map();
  }

  const posts: PostRow[] = entries.map((entry: any) => {
    const data = entry.data ?? {};
    const terms: any[] = termMap.get(data.id) ?? [];
    const tagSlugs = terms.map((t) => String(t.slug || "").toLowerCase()).filter(Boolean);
    const date = data.log_date ?? data.publishedAt ?? data.createdAt ?? null;
    return {
      slug: String(entry.id),
      title: String(data.title ?? "Untitled"),
      excerpt: String(data.excerpt ?? ""),
      content: data.content ?? [],
      date,
      dateISO: formatDateISO(date),
      minutes: readingMinutes(data.content),
      tagSlugs,
      tagsLine: tagSlugs.length ? tagSlugs.map((s) => `#${s}`).join(" ") : "#devlog",
    };
  });

  return { posts, cacheHint };
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 48) || "section";
}
