import { promises as fs } from "fs";
import path from "path";
import { createHash } from "crypto";

import { BROTHERHOODS, SEED_POSTS } from "@/lib/domain/brotherhoods";
import type {
  Assessment,
  Brotherhood,
  BrotherhoodMember,
  BrotherhoodPost,
  CouncilSession,
  Expedition,
  MentorMessage,
  MomentumEvent,
  Profile,
  Quest,
} from "@/lib/domain/types";
import { newId } from "@/lib/utils";

export interface AppStore {
  profiles: Profile[];
  assessments: Assessment[];
  expeditions: Expedition[];
  quests: Quest[];
  momentumEvents: MomentumEvent[];
  brotherhoods: Brotherhood[];
  members: BrotherhoodMember[];
  posts: BrotherhoodPost[];
  mentorMessages: MentorMessage[];
  councilSessions: CouncilSession[];
}

const STORE_PATH =
  process.env.ANTISTAGNANT_STORE_PATH ||
  path.join(process.cwd(), ".data", "antistagnant-store.json");

function emptyStore(): AppStore {
  const brotherhoods: Brotherhood[] = BROTHERHOODS.map((item) => ({
    ...item,
    id: newId(),
  }));
  const posts: BrotherhoodPost[] = SEED_POSTS.map((post) => {
    const brotherhood = brotherhoods.find((item) => item.slug === post.brotherhoodSlug);
    return {
      id: newId(),
      brotherhoodId: brotherhood?.id ?? brotherhoods[0].id,
      userId: "companion",
      authorName: post.authorName,
      kind: post.kind,
      content: post.content,
      createdAt: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 72).toISOString(),
    };
  });
  return {
    profiles: [],
    assessments: [],
    expeditions: [],
    quests: [],
    momentumEvents: [],
    brotherhoods,
    members: [],
    posts,
    mentorMessages: [],
    councilSessions: [],
  };
}

let cache: AppStore | null = null;
let cacheMtime = -1;
let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(work: () => Promise<T>): Promise<T> {
  const run = queue.then(work, work);
  queue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

async function ensureFile() {
  await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
  try {
    await fs.access(STORE_PATH);
  } catch {
    await fs.writeFile(STORE_PATH, JSON.stringify(emptyStore(), null, 2), "utf8");
  }
}

async function readStore(): Promise<AppStore> {
  await ensureFile();
  try {
    const stat = await fs.stat(STORE_PATH);
    if (cache && stat.mtimeMs === cacheMtime) return cache;
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as AppStore;
    if (!parsed.brotherhoods?.length) {
      cache = emptyStore();
      cacheMtime = stat.mtimeMs;
      return cache;
    }
    cache = parsed;
    cacheMtime = stat.mtimeMs;
    return cache;
  } catch {
    cache = emptyStore();
    cacheMtime = Date.now();
    return cache;
  }
}

async function persist(store: AppStore) {
  cache = store;
  const temp = `${STORE_PATH}.tmp`;
  await fs.writeFile(temp, JSON.stringify(store, null, 2), "utf8");
  await fs.rename(temp, STORE_PATH);
  try {
    cacheMtime = (await fs.stat(STORE_PATH)).mtimeMs;
  } catch {
    cacheMtime = Date.now();
  }
}

export async function withStore<T>(fn: (store: AppStore) => T | Promise<T>): Promise<T> {
  return enqueue(async () => {
    const store = await readStore();
    const result = await fn(store);
    await persist(store);
    return result;
  });
}

export async function readOnly<T>(fn: (store: AppStore) => T | Promise<T>): Promise<T> {
  return enqueue(async () => {
    const store = await readStore();
    return fn(store);
  });
}

export function hashPassword(password: string) {
  return createHash("sha256").update(`antistagnant:${password}`).digest("hex");
}
