"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";

import type { CompleteQuestSuccess } from "@/actions/expedition";
import { QuestCard } from "@/components/quests/quest-card";
import { Badge } from "@/components/ui/badge";
import type { MomentumEvent, Quest } from "@/lib/domain/types";

type CommandLiveState = {
  mission: Quest;
  challenge: Quest;
  points: number;
  events: MomentumEvent[];
  onLogged: (result: CompleteQuestSuccess) => void;
};

const CommandLiveContext = createContext<CommandLiveState | null>(null);

function useCommandLive() {
  const value = useContext(CommandLiveContext);
  if (!value) throw new Error("Command live surfaces must wrap CommandLiveProvider.");
  return value;
}

export function CommandLiveProvider({
  todayMission,
  challenge,
  momentum,
  recent,
  children,
}: {
  todayMission: Quest;
  challenge: Quest;
  momentum: number;
  recent: MomentumEvent[];
  children: ReactNode;
}) {
  const [mission, setMission] = useState(todayMission);
  const [challengeQuest, setChallenge] = useState(challenge);
  const [points, setPoints] = useState(momentum);
  const [events, setEvents] = useState(recent);
  const challengeIdRef = useRef(challengeQuest.id);
  challengeIdRef.current = challengeQuest.id;

  useEffect(() => {
    // Never let a stale RSC payload roll Momentum backwards after a successful log.
    if (momentum < points) return;
    setMission(todayMission);
    setChallenge(challenge);
    setPoints(momentum);
    setEvents(recent);
  }, [todayMission, challenge, momentum, recent, points]);

  const onLogged = useCallback((result: CompleteQuestSuccess) => {
    setPoints(result.momentum);
    setMission(result.todayMission);
    if (result.quest.id === challengeIdRef.current || result.quest.isChallengeOfDay) {
      setChallenge(result.quest);
    }
    if (!result.alreadyComplete) {
      setEvents((prev) => [
        {
          id: result.quest.id,
          userId: result.quest.userId,
          questId: result.quest.id,
          amount: result.gained || result.quest.momentumValue,
          reason: result.quest.title,
          pillar: result.quest.pillar,
          createdAt: result.quest.completedAt ?? new Date().toISOString(),
        },
        ...prev.filter((item) => item.questId !== result.quest.id),
      ]);
    }
  }, []);

  const value = useMemo<CommandLiveState>(
    () => ({
      mission,
      challenge: challengeQuest,
      points,
      events,
      onLogged,
    }),
    [mission, challengeQuest, points, events, onLogged]
  );

  return <CommandLiveContext.Provider value={value}>{children}</CommandLiveContext.Provider>;
}

export function CommandHero({
  expedition,
}: {
  expedition: { id: string; title: string } | null;
}) {
  const { mission, points, onLogged } = useCommandLive();
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="rounded-xl border border-border bg-card p-6 lg:col-span-2">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Today&apos;s mission</p>
        <h2 className="mt-2 font-display text-3xl">{mission.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{mission.description}</p>
        <div className="mt-5">
          <QuestCard
            key={`${mission.id}-${mission.status}-${mission.completedAt ?? "open"}`}
            quest={mission}
            onLogged={onLogged}
          />
        </div>
      </section>
      <section className="rounded-xl border border-accent/30 bg-accent/5 p-6">
        <p className="text-[11px] uppercase tracking-[0.2em] text-accent">Momentum</p>
        <p className="mt-2 font-display text-6xl text-accent">{points}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Earned by action, not by opening the app. Leadership and service weigh more than reading.
        </p>
        {expedition && (
          <p className="mt-6 text-sm">
            Current expedition:{" "}
            <Link href={`/expeditions/${expedition.id}`} className="text-accent hover:underline">
              {expedition.title}
            </Link>
          </p>
        )}
      </section>
    </div>
  );
}

export function CommandChallenge() {
  const { challenge, onLogged } = useCommandLive();
  return (
    <section>
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-2xl">Challenge of the day</h2>
        {challenge.status === "completed" && <Badge variant="success">Kept</Badge>}
      </div>
      <QuestCard
        key={`${challenge.id}-${challenge.status}-${challenge.completedAt ?? "open"}`}
        quest={challenge}
        onLogged={onLogged}
      />
    </section>
  );
}

export function CommandRecent() {
  const { events } = useCommandLive();
  return (
    <section>
      <h2 className="mb-4 text-2xl">Recent progress</h2>
      {events.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing logged yet. Momentum begins with a finished quest.</p>
      ) : (
        <ul className="space-y-3">
          {events.map((event) => (
            <li key={event.id} className="flex justify-between gap-4 border-b border-border/60 pb-3 text-sm">
              <span>{event.reason}</span>
              <span className="shrink-0 text-accent">+{event.amount}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
