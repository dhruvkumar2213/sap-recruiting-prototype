import { useMemo } from 'react';
import {
  PIPELINE_STAGE_ORDER,
  PipelineStage,
  RecruitingState,
} from '../types/recruiting';

interface ReportsSectionProps {
  state: RecruitingState;
  onSelectStageFilter?: (stage: PipelineStage) => void;
}

const STAGE_BAR_COLORS: Record<PipelineStage, string> = {
  [PipelineStage.Applied]: '#60A5FA',
  [PipelineStage.Screening]: '#3B82F6',
  [PipelineStage.Interview]: '#0A6ED1',
  [PipelineStage.Offer]: '#004990',
  [PipelineStage.Hired]: '#16A34A',
  [PipelineStage.Rejected]: '#94A3B8',
};

export function ReportsSection({
  state,
  onSelectStageFilter,
}: ReportsSectionProps) {
  const stageStats = useMemo(() => {
    const total = state.candidates.length;
    const counts = PIPELINE_STAGE_ORDER.map((stage) => {
      const count = state.candidates.filter((c) => c.stage === stage).length;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return { stage, count, pct };
    });
    const maxCount = Math.max(1, ...counts.map((c) => c.count));
    return { counts, total, maxCount };
  }, [state.candidates]);

  const departmentStats = useMemo(() => {
    const deptMap = new Map<
      string,
      {
        department: string;
        reqCount: number;
        openings: number;
        candidates: number;
        hires: number;
      }
    >();

    for (const req of state.requisitions) {
      const existing = deptMap.get(req.department) ?? {
        department: req.department,
        reqCount: 0,
        openings: 0,
        candidates: 0,
        hires: 0,
      };
      existing.reqCount += 1;
      existing.openings += req.openings;
      deptMap.set(req.department, existing);
    }

    const reqLookup = new Map(state.requisitions.map((r) => [r.id, r]));
    for (const cand of state.candidates) {
      const req = reqLookup.get(cand.requisitionId);
      const deptName = req?.department ?? 'Unassigned';
      const existing = deptMap.get(deptName) ?? {
        department: deptName,
        reqCount: 0,
        openings: 0,
        candidates: 0,
        hires: 0,
      };
      existing.candidates += 1;
      if (cand.stage === PipelineStage.Hired) {
        existing.hires += 1;
      }
      deptMap.set(deptName, existing);
    }

    const rows = Array.from(deptMap.values()).sort((a, b) => {
      if (b.hires !== a.hires) return b.hires - a.hires;
      return b.candidates - a.candidates;
    });

    const totals = rows.reduce(
      (acc, r) => ({
        reqCount: acc.reqCount + r.reqCount,
        openings: acc.openings + r.openings,
        candidates: acc.candidates + r.candidates,
        hires: acc.hires + r.hires,
      }),
      { reqCount: 0, openings: 0, candidates: 0, hires: 0 }
    );

    return { rows, totals };
  }, [state.requisitions, state.candidates]);

  const totalFillRate =
    departmentStats.totals.openings > 0
      ? Math.min(
          100,
          Math.round(
            (departmentStats.totals.hires / departmentStats.totals.openings) *
              100
          )
        )
      : 0;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Report 1: Candidates per pipeline stage (Bar Chart) */}
      <section className="xl:col-span-6 bg-white border border-[#DCE3EC] rounded-lg p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EDF1F5]">
            <div>
              <h2 className="text-base font-semibold text-[#1D2D3E]">
                Candidates per Pipeline Stage
              </h2>
              <p className="text-xs text-[#556B82] mt-0.5">
                Live distribution across all {stageStats.total} registered
                candidates · Click a bar to filter
              </p>
            </div>
            <span className="font-mono text-xs text-[#556B82] tabular-nums whitespace-nowrap shrink-0">
              n = {stageStats.total}
            </span>
          </div>

          {/* Responsive Bar Chart */}
          <div className="mt-6">
            <div className="relative h-60 flex items-end justify-between gap-3 pt-8 pb-2 px-2 border-b border-[#DCE3EC]">
              {/* Horizontal reference lines */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-8 bottom-2 flex flex-col justify-between pointer-events-none"
              >
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="w-full border-t border-dashed border-[#EDF1F5]"
                  />
                ))}
              </div>

              {stageStats.counts.map(({ stage, count, pct }) => {
                const heightPct =
                  count === 0
                    ? 0
                    : Math.max(8, Math.round((count / stageStats.maxCount) * 100));
                return (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => onSelectStageFilter?.(stage)}
                    className="group relative z-10 flex-1 h-full flex flex-col items-center justify-end focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A6ED1] rounded"
                    title={`${stage}: ${count} candidates (${pct}%)`}
                  >
                    <span className="font-mono text-xs font-semibold text-[#1D2D3E] tabular-nums mb-1.5 transition-transform duration-150 group-hover:-translate-y-0.5">
                      {count}
                    </span>
                    <div className="w-full max-w-[52px] h-[168px] flex items-end justify-center">
                      <div
                        style={{
                          height: `${heightPct}%`,
                          backgroundColor: STAGE_BAR_COLORS[stage],
                        }}
                        className="w-full rounded-t transition-opacity duration-150 group-hover:opacity-85"
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* X-axis labels */}
            <div className="grid grid-cols-6 gap-3 pt-2.5 px-2">
              {stageStats.counts.map(({ stage, pct }) => (
                <div key={stage} className="text-center">
                  <div className="text-xs font-medium text-[#1D2D3E] truncate">
                    {stage}
                  </div>
                  <div className="font-mono text-[11px] text-[#556B82] tabular-nums">
                    {pct}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-[#EDF1F5] flex items-center justify-between text-xs text-[#556B82]">
          <span>
            Active in funnel:{' '}
            <strong className="font-semibold text-[#1D2D3E] tabular-nums">
              {
                state.candidates.filter(
                  (c) =>
                    c.stage !== PipelineStage.Hired &&
                    c.stage !== PipelineStage.Rejected
                ).length
              }
            </strong>
          </span>
          <span>
            Conversion to hire:{' '}
            <strong className="font-semibold text-[#15803D] tabular-nums">
              {stageStats.total > 0
                ? Math.round(
                    (state.candidates.filter(
                      (c) => c.stage === PipelineStage.Hired
                    ).length /
                      stageStats.total) *
                      100
                  )
                : 0}
              %
            </strong>
          </span>
        </div>
      </section>

      {/* Report 2: Hires per Department (Table + Fill Progress) */}
      <section className="xl:col-span-6 bg-white border border-[#DCE3EC] rounded-lg p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EDF1F5]">
            <div>
              <h2 className="text-base font-semibold text-[#1D2D3E]">
                Hires per Department
              </h2>
              <p className="text-xs text-[#556B82] mt-0.5">
                Real-time headcount fulfillment against open job requisitions
              </p>
            </div>
            <span className="font-mono text-xs text-[#15803D] font-semibold tabular-nums whitespace-nowrap shrink-0">
              {departmentStats.totals.hires} / {departmentStats.totals.openings}{' '}
              filled
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCE3EC] text-[11px] font-semibold text-[#556B82] uppercase tracking-wider">
                  <th className="py-2.5 pr-3">Department</th>
                  <th className="py-2.5 px-2 text-right">Reqs</th>
                  <th className="py-2.5 px-2 text-right">Openings</th>
                  <th className="py-2.5 px-2 text-right">Candidates</th>
                  <th className="py-2.5 px-2 text-right">Hired</th>
                  <th className="py-2.5 pl-3 w-32">Fill Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F5] text-sm">
                {departmentStats.rows.map((row) => {
                  const fillRate =
                    row.openings > 0
                      ? Math.min(100, Math.round((row.hires / row.openings) * 100))
                      : 0;
                  return (
                    <tr
                      key={row.department}
                      className="h-10 hover:bg-[#F5F7FA] transition-colors"
                    >
                      <td className="py-2 pr-3 font-medium text-[#1D2D3E] whitespace-nowrap">
                        {row.department}
                      </td>
                      <td className="py-2 px-2 text-right font-mono text-xs text-[#475569] tabular-nums">
                        {row.reqCount}
                      </td>
                      <td className="py-2 px-2 text-right font-mono text-xs text-[#475569] tabular-nums">
                        {row.openings}
                      </td>
                      <td className="py-2 px-2 text-right font-mono text-xs text-[#475569] tabular-nums">
                        {row.candidates}
                      </td>
                      <td className="py-2 px-2 text-right font-mono text-xs font-semibold text-[#15803D] tabular-nums">
                        {row.hires}
                      </td>
                      <td className="py-2 pl-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-[#EDF1F5] rounded-sm overflow-hidden">
                            <div
                              className="h-full bg-[#0A6ED1] transition-all duration-300"
                              style={{
                                width: `${fillRate}%`,
                                backgroundColor:
                                  fillRate >= 100 ? '#16A34A' : '#0A6ED1',
                              }}
                            />
                          </div>
                          <span className="font-mono text-[11px] text-[#556B82] tabular-nums w-8 text-right">
                            {fillRate}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t border-[#DCE3EC] bg-[#F8FAFC] text-xs font-semibold text-[#1D2D3E]">
                  <td className="py-2.5 pr-3">All Departments</td>
                  <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                    {departmentStats.totals.reqCount}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                    {departmentStats.totals.openings}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                    {departmentStats.totals.candidates}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono text-[#15803D] tabular-nums">
                    {departmentStats.totals.hires}
                  </td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums">
                    {totalFillRate}%
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#EDF1F5] flex items-center justify-between text-xs text-[#556B82]">
          <span>Updates automatically when offers are accepted or stage changes to Hired</span>
        </div>
      </section>
    </div>
  );
}
