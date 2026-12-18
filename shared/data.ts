import type { Contest, Dataset } from "./types";
import { validateDataset } from "./validation";
export function upsertContest(data: Dataset, contest: Contest): Dataset {
  const previous = data.contests.find((c) => c.id === contest.id);
  if (previous?.comparePrediction && contest.comparePrediction === undefined)
    contest = { ...contest, comparePrediction: true };
  return validateDataset({
    ...data,
    contests: [...data.contests.filter((c) => c.id !== contest.id), contest],
  });
}
