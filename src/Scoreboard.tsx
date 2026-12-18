import FixedTable from "./FixedTable";
import * as stylex from "@stylexjs/stylex";
import { ui } from "./styles/ui";
import { countryTint, tables } from "./styles/tables";
import { useMemo, useRef } from "react";
import { compareContest } from "../shared/comparison";
import { canonicalResult } from "../shared/ranking";
import Pagination, { usePagination } from "./Pagination";
import type { ScoreboardProps } from "./ContestScoreboard";

export default function Scoreboard({
  contest,
  aliases,
  onSelect,
  predictionData,
}: ScoreboardProps) {
  // Sort only the expanded contest, and create cells only for its current page.
  const results = useMemo(
    () =>
      [...contest.results].sort(
        (a, b) => b.solved - a.solved || a.penalty - b.penalty,
      ),
    [contest.results],
  );
  const comparison = useMemo(
    () =>
      contest.comparePrediction && predictionData
        ? compareContest(contest, predictionData)
        : null,
    [contest, predictionData],
  );
  const meanRankError = comparison?.size
    ? [...comparison.values()].reduce(
        (sum, match) => sum + Math.abs(match.difference), 0,
      ) / comparison.size
    : null;
  const resultsRef = useRef<HTMLDivElement>(null);
  const pagination = usePagination(results.length);
  const problems = Array.from({ length: contest.problemCount }, (_, i) =>
    String.fromCharCode(65 + i),
  );
  return (
    <div>
      {comparison && (
        <p {...stylex.props(ui.paragraph, ui.muted)}>
          賽前戰力（截至比賽前一日）。已配對 {comparison.size} / {results.length} 隊。
          {meanRankError !== null && `平均名次誤差 ${meanRankError.toFixed(1)} 名。`}
          預測及對照名次皆以有歷史戰力的參賽隊伍計算；名次差為預測減實際，正值代表超出預期。
          未配對隊伍顯示「—」。
        </p>
      )}
      <p {...stylex.props(tables.swipeHint)}>左右滑動查看各題</p>
      <div {...stylex.props(tables.scroll)} ref={resultsRef}>
        <FixedTable
          widths={[
            comparison ? 88 : 56, 222, 58, 84,
            ...(comparison ? [120, 100, 100, 88] : []),
            ...problems.map(() => 68),
          ]}
          flexibleColumn={1}
          label={`${contest.name}逐題記分板`}
        >
          <thead>
            <tr>
              <th
                {...stylex.props(tables.head, tables.scoreboardCell)}
                scope="col"
              >
                {comparison ? "官方名次" : "#"}
              </th>
              <th
                {...stylex.props(
                  tables.head,
                  tables.scoreboardCell,
                  tables.scoreboardTeam,
                )}
                scope="col"
              >
                隊伍
              </th>
              <th
                {...stylex.props(tables.head, tables.scoreboardCell)}
                scope="col"
              >
                AC
              </th>
              <th
                {...stylex.props(tables.head, tables.scoreboardCell)}
                scope="col"
              >
                Penalty
              </th>
              {comparison && ["賽前戰力分數", "預測名次", "對照名次", "名次差"].map((label) => (
                <th key={label} scope="col" {...stylex.props(tables.head, tables.scoreboardCell)}>{label}</th>
              ))}
              {problems.map((label) => (
                <th
                  {...stylex.props(tables.head, tables.scoreboardCell)}
                  scope="col"
                  key={label}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {results.slice(pagination.start, pagination.end).map((r) => (
              <tr
                key={`${r.team}-${r.affiliation}-${r.country}`}
                {...stylex.props(tables.row, countryTint(r.country))}
                data-country={r.country}
              >
                <td {...stylex.props(tables.cell, tables.scoreboardCell)}>
                  {r.rank}
                </td>
                <td
                  {...stylex.props(
                    tables.cell,
                    tables.scoreboardCell,
                    tables.scoreboardTeam,
                  )}
                >
                  <button
                    {...stylex.props(
                      ui.button,
                      ui.textButton,
                      tables.teamButton,
                    )}
                    disabled={comparison !== null && !comparison.has(r)}
                    onClick={() => onSelect(canonicalResult(r, aliases))}
                    title={r.team}
                  >
                    {r.team}
                  </button>
                  {r.sourceGroup && (
                    <small
                      {...stylex.props(tables.cellSmall, tables.ellipsis)}
                      title={r.sourceGroup}
                    >
                      {r.sourceGroup}
                    </small>
                  )}
                </td>
                <td {...stylex.props(tables.cell, tables.scoreboardCell)}>
                  {r.solved}
                </td>
                <td {...stylex.props(tables.cell, tables.scoreboardCell)}>
                  {r.penalty}
                </td>
                {comparison && (() => {
                  const match = comparison.get(r);
                  return [
                    match?.team.rating.toFixed(2) ?? "—",
                    match?.predictedRank ?? "—",
                    match?.actualRank ?? "—",
                    match ? `${match.difference > 0 ? "+" : ""}${match.difference}` : "—",
                  ].map((value, i) => (
                    <td key={i} {...stylex.props(tables.cell, tables.scoreboardCell)}>{value}</td>
                  ));
                })()}
                {problems.map((label, j) => {
                  const p = r.problems[j];
                  return (
                    <td
                      key={label}
                      {...stylex.props(
                        tables.cell,
                        tables.scoreboardCell,
                        p?.solved
                          ? tables.positive
                          : p?.attempts
                            ? tables.negative
                            : null,
                      )}
                      title={
                        p?.solved
                          ? "Accepted"
                          : p?.attempts
                            ? "未通過"
                            : "未提交"
                      }
                    >
                      {p?.solved ? `${p.time ?? "AC"}` : p?.attempts ? "−" : ""}
                      <small {...stylex.props(tables.cellSmall)}>
                        {p?.attempts ? `${p.attempts} tries` : ""}
                      </small>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </FixedTable>
      </div>
      {!results.length && (
        <p {...stylex.props(ui.paragraph, ui.empty)}>此場比賽尚無隊伍成績。</p>
      )}
      <Pagination
        pagination={pagination}
        resultsRef={resultsRef}
        label={contest.name + "記分板"}
        unit="隊"
      />
    </div>
  );
}
