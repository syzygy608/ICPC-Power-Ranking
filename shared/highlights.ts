import { affiliationKey, type Contest, type Result } from "./types";
export const schoolKey = (name: string) =>
  affiliationKey(name);

type HighlightTeam = {
  team: string;
  affiliation: string;
  country: string;
  id?: string;
  history?: readonly {
    contest: Pick<Contest, "status">;
    result: Pick<Result, "apacRegionalChampion">;
  }[];
};

export function isApacRegionalChampion(team: HighlightTeam) {
  return (
    team.history?.some(
      ({ contest, result }) =>
        contest.status === "final" && result.apacRegionalChampion === true,
    ) ?? false
  );
}

// Input is the complete ranking, before any search, country or school display filter.
export function selectTaiwanHighlights<T extends HighlightTeam>(
  ranked: T[],
  predictionLimit = 10,
  perSchool = 2,
): T[] {
  const eligible = ranked.filter(
    (team) => team.country === "TW" && schoolKey(team.affiliation),
  );
  const champions = eligible.filter(isApacRegionalChampion);
  const championSchools = new Set(
    champions.map((team) => schoolKey(team.affiliation)),
  );
  const counts = new Map<string, number>();
  const teams = new Set<string>();
  const invited: T[] = [];
  const predicted: T[] = [];

  for (const team of champions) {
    const id = team.id ?? team.team;
    if (teams.has(id)) continue;
    invited.push(team);
    teams.add(id);
  }
  for (const team of eligible) {
    if (predicted.length >= predictionLimit) break;
    const school = schoolKey(team.affiliation);
    const id = team.id ?? team.team;
    if (
      championSchools.has(school) ||
      teams.has(id) ||
      (counts.get(school) ?? 0) >= perSchool
    )
      continue;
    predicted.push(team);
    teams.add(id);
    counts.set(school, (counts.get(school) ?? 0) + 1);
  }
  return [...invited, ...predicted];
}
