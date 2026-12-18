import { canonicalResult, rankTeams } from "./ranking";
import type { Contest, Dataset } from "./types";

export function compareContest(
  contest: Contest,
  data: Dataset,
) {
  const ranked = rankTeams({
    ...data,
    contests: data.contests.filter((c) => c.id !== contest.id && c.date < contest.date),
  });
  const ratings = new Map(ranked.map((team) => [team.id, team]));
  const matched = contest.results.flatMap((result) => {
    const team = ratings.get(canonicalResult(result, data.aliases));
    return team ? [{ result, team }] : [];
  });
  const predicted = [...matched].sort((a, b) => b.team.rating - a.team.rating);
  const predictedRanks = new Map<number, number>();
  predicted.forEach(({ team }, i) => {
    if (!predictedRanks.has(team.rating)) predictedRanks.set(team.rating, i + 1);
  });
  const actual = [...matched].sort((a, b) => a.result.rank - b.result.rank);
  const actualRanks = new Map<number, number>();
  return new Map(
    actual.map(({ result, team }, i) => {
      if (!actualRanks.has(result.rank)) actualRanks.set(result.rank, i + 1);
      const actualRank = actualRanks.get(result.rank)!;
      const predictedRank = predictedRanks.get(team.rating)!;
      return [
        result,
        { team, actualRank, predictedRank, difference: predictedRank - actualRank },
      ];
    }),
  );
}
