import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { HomeLanguage } from '@/lib/home-copy';
import {
  removeBlockHighlight,
  updateBlockHighlightStyle,
  upsertBlockHighlight,
  type BlockHighlightsMap,
  type HighlightStyle,
  type HighlightsStore,
} from '@/lib/editorial-highlights';

const DATA_FILE_PATH = path.join(
  process.cwd(),
  'lib',
  'editorial-highlights.json',
);

const SLUG_PATTERN = /^[a-z0-9-]{1,80}$/;
const BLOCK_KEY_PATTERN = /^[a-zA-Z0-9:_-]{1,140}$/;

let writeQueue: Promise<unknown> = Promise.resolve();

function isDevEnvironment(): boolean {
  return process.env.NODE_ENV === 'development';
}

function isValidLanguage(value: unknown): value is HomeLanguage {
  return value === 'zh' || value === 'en';
}

function isValidStyle(value: unknown): value is HighlightStyle {
  return value === 'marker' || value === 'wavy';
}

async function readStore(): Promise<HighlightsStore> {
  try {
    const raw = await readFile(DATA_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as HighlightsStore;
    }
  } catch {
    // Fall back to empty store if missing or uninitialized
  }
  return {};
}

async function writeStore(store: HighlightsStore): Promise<void> {
  const cleaned: HighlightsStore = {};
  for (const slug of Object.keys(store).sort()) {
    const byLang = store[slug];
    if (!byLang) continue;
    const nextByLang: Partial<Record<HomeLanguage, BlockHighlightsMap>> = {};
    for (const lang of ['zh', 'en'] as const) {
      const blocks = byLang[lang];
      if (!blocks) continue;
      const nextBlocks: BlockHighlightsMap = {};
      for (const blockKey of Object.keys(blocks).sort()) {
        const items = blocks[blockKey];
        if (Array.isArray(items) && items.length > 0) {
          nextBlocks[blockKey] = items;
        }
      }
      if (Object.keys(nextBlocks).length > 0) {
        nextByLang[lang] = nextBlocks;
      }
    }
    if (Object.keys(nextByLang).length > 0) {
      cleaned[slug] = nextByLang;
    }
  }

  await writeFile(
    DATA_FILE_PATH,
    `${JSON.stringify(cleaned, null, 2)}\n`,
    'utf8',
  );
}

export async function GET(request: Request) {
  if (!isDevEnvironment()) {
    return new Response('Not found', { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('slug');
  const language = searchParams.get('language');

  if (!slug || !SLUG_PATTERN.test(slug) || !isValidLanguage(language)) {
    return Response.json(
      { error: 'Invalid slug or language' },
      { status: 400 },
    );
  }

  const store = await readStore();
  return Response.json({
    highlights: store[slug]?.[language] ?? {},
  });
}

type MutationBody =
  | {
      action: 'add';
      slug: string;
      language: HomeLanguage;
      blockKey: string;
      start: number;
      end: number;
      style: HighlightStyle;
      text: string;
      plainText?: string;
    }
  | {
      action: 'update';
      slug: string;
      language: HomeLanguage;
      blockKey: string;
      id: string;
      style: HighlightStyle;
    }
  | {
      action: 'remove';
      slug: string;
      language: HomeLanguage;
      blockKey: string;
      id: string;
    };

export async function POST(request: Request) {
  if (!isDevEnvironment()) {
    return new Response('Not found', { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  if (!body || typeof body !== 'object') {
    return Response.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const payload = body as Partial<MutationBody>;
  const { slug, language, blockKey, action } = payload;

  if (
    typeof slug !== 'string' ||
    !SLUG_PATTERN.test(slug) ||
    !isValidLanguage(language) ||
    typeof blockKey !== 'string' ||
    !BLOCK_KEY_PATTERN.test(blockKey)
  ) {
    return Response.json(
      { error: 'Invalid slug, language, or blockKey' },
      { status: 400 },
    );
  }

  const runMutation = async (): Promise<Response> => {
    const store = await readStore();
    const byLang = store[slug] ?? {};
    const blocks: BlockHighlightsMap = { ...byLang[language] };
    const current = blocks[blockKey] ?? [];

    if (action === 'add') {
      const { start, end, style, text, plainText } = payload as Extract<
        MutationBody,
        { action: 'add' }
      >;
      if (
        typeof start !== 'number' ||
        typeof end !== 'number' ||
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        end <= start ||
        !isValidStyle(style) ||
        typeof text !== 'string' ||
        text.length === 0 ||
        text.length > 600
      ) {
        return Response.json(
          { error: 'Invalid highlight range' },
          { status: 400 },
        );
      }

      blocks[blockKey] = upsertBlockHighlight(
        current,
        { start, end, style, text },
        typeof plainText === 'string' ? plainText : undefined,
      );
    } else if (action === 'update') {
      const { id, style } = payload as Extract<
        MutationBody,
        { action: 'update' }
      >;
      if (typeof id !== 'string' || !id || !isValidStyle(style)) {
        return Response.json(
          { error: 'Invalid highlight update' },
          { status: 400 },
        );
      }
      blocks[blockKey] = updateBlockHighlightStyle(current, id, style);
    } else if (action === 'remove') {
      const { id } = payload as Extract<MutationBody, { action: 'remove' }>;
      if (typeof id !== 'string' || !id) {
        return Response.json(
          { error: 'Invalid highlight id' },
          { status: 400 },
        );
      }
      const next = removeBlockHighlight(current, id);
      if (next.length > 0) {
        blocks[blockKey] = next;
      } else {
        delete blocks[blockKey];
      }
    } else {
      return Response.json({ error: 'Unknown action' }, { status: 400 });
    }

    store[slug] = { ...byLang, [language]: blocks };
    await writeStore(store);

    return Response.json({ highlights: blocks });
  };

  const resultPromise = writeQueue.then(runMutation, runMutation);
  writeQueue = resultPromise.then(
    () => undefined,
    () => undefined,
  );

  return resultPromise;
}
