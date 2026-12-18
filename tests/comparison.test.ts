import { expect, test } from "bun:test";
import seed from "../src/data";
import { validateDataset } from "../shared/validation";
import { rankTeams } from "../shared/ranking";
import { compareContest } from "../shared/comparison";
import { upsertContest } from "../shared/data";

test("Yunlin counts in the current ranking and uses independent pre-contest power ratings", () => {
  const data = validateDataset(seed);
  const contest = data.contests.find((c) => c.id === "yunlin-regional-2026")!;
  expect(contest.comparePrediction).toBe(true);
  expect(contest.results).toHaveLength(110);
  expect(contest.problemCount).toBe(14);
  const historical = { ...data, contests: data.contests.filter((c) => c !== contest) };
  const ranked = rankTeams(data);
  expect(ranked).toHaveLength(rankTeams(historical).length + 10);
  expect(ranked.find((t) => t.team === "Tideology")?.history[0].contest.id).toBe(contest.id);
  expect(ranked.find((t) => t.team === "Tideology")?.rating).not.toBe(rankTeams(historical).find((t) => t.team === "Tideology")?.rating);
  const comparison = compareContest(contest, data);
  expect(comparison.size).toBe(100);
  const future = { ...contest, id: "future-regional", date: "2027-01-01" };
  expect(compareContest(contest, { ...data, contests: [...data.contests, future] })).toEqual(comparison);
  const winner = comparison.get(contest.results[0])!;
  expect(winner.team.team).toBe("Tideology");
  expect(winner.team.rating.toFixed(2)).toBe("85.69");
  expect(winner.team.history.some((h) => h.contest.id === contest.id)).toBe(false);
  expect(winner.actualRank).toBe(1);
  expect(winner.predictedRank).toBe(4);
  expect(winner.difference).toBe(3);
  expect(comparison.has(contest.results.find((r) => r.country === "PH")!)).toBe(false);
  expect(upsertContest(data, { ...contest, comparePrediction: undefined }).contests.at(-1)?.comparePrediction).toBe(true);
});

test("previous comparison-only backups retain the prediction view and count in current rankings", () => {
  const data = validateDataset(seed);
  const contest = data.contests.find((c) => c.comparePrediction)!;
  const legacy = { ...contest, comparePrediction: undefined, comparisonOnly: true };
  const restored = validateDataset({
    ...data,
    contests: data.contests.map((c) => c.id === contest.id ? legacy : c),
  });
  expect(restored).toEqual(data);
  expect(rankTeams(restored)).toEqual(rankTeams(data));
});
