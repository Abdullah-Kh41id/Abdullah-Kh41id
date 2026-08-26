import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";

process.env.ANTISTAGNANT_STORE_PATH = path.join(
  mkdtempSync(path.join(os.tmpdir(), "as-quest-")),
  "store.json"
);

const PROOF = "I spoke to three people and wrote down what they actually said.";

function isError(result: unknown): result is { error: string } {
  return Boolean(result && typeof result === "object" && "error" in result);
}

async function main() {
  const {
    completeQuest,
    ensureProfile,
    getCommandBoard,
    getProfile,
    listQuests,
    selectTodayMission,
    startExpedition,
  } = await import("./repository");

  const user = await ensureProfile({
    id: "climber-1",
    email: "climber@example.com",
    displayName: "Climber",
  });

  const expedition = await startExpedition({ userId: user.id, slug: "launch-first-business" });
  assert.ok(expedition, "expedition starts");

  const quests = await listQuests(user.id, expedition.id);
  const first = quests[0];
  const second = quests[1];
  assert.ok(first && second, "expedition has quests");
  assert.equal(first.status, "pending");

  const boardBefore = await getCommandBoard(user.id, expedition.id);
  assert.equal(boardBefore.todayMission.id, first.id);

  const firstLog = await completeQuest(user.id, first.id, PROOF);
  assert.equal(isError(firstLog), false, "first log must not error");
  if (isError(firstLog)) throw new Error(firstLog.error);
  assert.equal(firstLog.alreadyComplete, false);
  assert.equal(firstLog.quest.status, "completed");

  const profileAfterFirst = await getProfile(user.id);
  assert.ok(profileAfterFirst);
  assert.equal(profileAfterFirst.momentum, first.momentumValue);

  const retry = await completeQuest(user.id, first.id, PROOF);
  assert.equal(isError(retry), false, "retry must not return 'already complete' as an error");
  if (isError(retry)) throw new Error(retry.error);
  assert.equal(retry.alreadyComplete, true);

  const profileAfterRetry = await getProfile(user.id);
  assert.ok(profileAfterRetry);
  assert.equal(
    profileAfterRetry.momentum,
    first.momentumValue,
    "retry must not grant Momentum twice"
  );

  const boardAfter = await getCommandBoard(user.id, expedition.id);
  assert.equal(boardAfter.todayMission.id, second.id, "today's mission advances after a log");
  assert.equal(boardAfter.todayMission.status, "pending");

  const challenge = boardAfter.challenge;
  const picked = selectTodayMission(
    boardAfter.quests.map((quest) =>
      quest.id === second.id ? { ...quest, status: "completed" as const } : quest
    ),
    challenge
  );
  assert.notEqual(picked.id, second.id);

  const parallel = await Promise.all([
    completeQuest(user.id, second.id, PROOF),
    completeQuest(user.id, second.id, PROOF),
  ]);
  const errors = parallel.filter(isError);
  assert.equal(errors.length, 0, "concurrent first logs must not error");
  const completions = parallel.filter((item) => !isError(item));
  assert.equal(completions.filter((item) => !item.alreadyComplete).length, 1);
  assert.equal(completions.filter((item) => item.alreadyComplete).length, 1);

  const profileFinal = await getProfile(user.id);
  assert.ok(profileFinal);
  assert.equal(profileFinal.momentum, first.momentumValue + second.momentumValue);

  console.log("complete-quest tests passed");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
