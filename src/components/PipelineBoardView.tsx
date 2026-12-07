import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarPlus,
  FileSignature,
  Search,
} from 'lucide-react';
import {
  ACTIVE_PROGRESSION_STAGES,
  PIPELINE_STAGE_ORDER,
  PipelineStage,
  RecruitingState,
} from '../types/recruiting';
import { getInitials } from '../utils/storage';

interface PipelineBoardViewProps {
  state: RecruitingState;
  selectedRequisitionId: string;
  onSelectRequisitionId: (reqId: string) => void;
  onMoveStage: (candidateId: string, newStage: PipelineStage) => void;
  onInspectCandidate: (candidateId: string) => void;
  onQuickScheduleInterview: (candidateId: string) => void;
  onQuickCreateOffer: (candidateId: string) => void;
}

const STAGE_TOP_ACCENT: Record<PipelineStage, string> = {
  [PipelineStage.Applied]: '#60A5FA',
  [PipelineStage.Screening]: '#3B82F6',
  [PipelineStage.Interview]: '#0A6ED1',
  [PipelineStage.Offer]: '#004990',
  [PipelineStage.Hired]: '#16A34A',
  [PipelineStage.Rejected]: '#94A3B8',
};

export function PipelineBoardView({
  state,
  selectedRequisitionId,
  onSelectRequisitionId,
  onMoveStage,
  onInspectCandidate,
  onQuickScheduleInterview,
  onQuickCreateOffer,
}: PipelineBoardViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const reqLookup = useMemo(
    () => new Map(state.requisitions.map((r) => [r.id, r])),
    [state.requisitions]
  );

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.candidates.filter((c) => {
      const matchesReq =
        selectedRequisitionId === 'All' ||
        c.requisitionId === selectedRequisitionId;
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q));
      return matchesReq && matchesQuery;
    });
  }, [state.candidates, selectedRequisitionId, searchQuery]);

  const getNextStage = (current: PipelineStage): PipelineStage | null => {
    const idx = ACTIVE_PROGRESSION_STAGES.indexOf(current);
    if (idx >= 0 && idx < ACTIVE_PROGRESSION_STAGES.length - 1) {
      return ACTIVE_PROGRESSION_STAGES[idx + 1];
    }
    return null;
  };

  return (
    <div className="space-y-4">
      {/* Pipeline Filter Bar */}
      <div className="bg-white border border-[#DCE3EC] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 flex-col sm:flex-row sm:items-center gap-3">
          <select
            value={selectedRequisitionId}
            onChange={(e) => onSelectRequisitionId(e.target.value)}
            aria-label="Filter pipeline by job requisition"
            className="px-3 py-2 text-xs font-medium bg-[#F8FAFC] border border-[#DCE3EC] rounded-md text-[#1D2D3E] focus:outline-none focus:border-[#0A6ED1] max-w-sm"
          >
            <option value="All">All Requisitions ({state.candidates.length})</option>
            {state.requisitions.map((req) => {
              const count = state.candidates.filter(
                (c) => c.requisitionId === req.id
              ).length;
              return (
                <option key={req.id} value={req.id}>
                  {req.code} · {req.title} ({count})
                </option>
              );
            })}
          </select>

          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-[#556B82] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter candidates in pipeline..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8FAFC] border border-[#DCE3EC] rounded-md text-[#1D2D3E] placeholder:text-[#788FA6] focus:outline-none focus:border-[#0A6ED1] focus:bg-white"
            />
          </div>
        </div>

        <div className="text-xs text-[#556B82] tabular-nums">
          Showing <strong className="text-[#1D2D3E]">{filteredCandidates.length}</strong>{' '}
          candidates across 6 stages
        </div>
      </div>

      {/* Horizontal 6-Stage Talent Pipeline Board */}
      <div className="overflow-x-auto pb-2">
        <div className="grid grid-cols-6 gap-3 min-w-[1140px]">
          {PIPELINE_STAGE_ORDER.map((stage) => {
            const stageCandidates = filteredCandidates.filter(
              (c) => c.stage === stage
            );
            return (
              <section
                key={stage}
                className="bg-[#EEF2F6] border border-[#DCE3EC] rounded-lg flex flex-col min-h-[520px]"
              >
                {/* Stage Column Header */}
                <div
                  className="px-3.5 py-3 bg-white border-b border-[#DCE3EC] rounded-t-lg flex items-center justify-between"
                  style={{
                    borderTopWidth: '3px',
                    borderTopColor: STAGE_TOP_ACCENT[stage],
                  }}
                >
                  <h3 className="text-xs font-semibold text-[#1D2D3E]">
                    {stage}
                  </h3>
                  <span className="font-mono text-xs font-semibold text-[#556B82] tabular-nums">
                    {stageCandidates.length}
                  </span>
                </div>

                {/* Column Cards */}
                <div className="p-2.5 space-y-2.5 flex-1">
                  {stageCandidates.length === 0 ? (
                    <div className="py-8 px-3 text-center text-xs text-[#788FA6]">
                      No candidates
                    </div>
                  ) : (
                    stageCandidates.map((cand) => {
                      const req = reqLookup.get(cand.requisitionId);
                      const nextStage = getNextStage(cand.stage);
                      return (
                        <div
                          key={cand.id}
                          className="bg-white border border-[#DCE3EC] rounded-md p-3 space-y-2.5 hover:border-[#0A6ED1]/50 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onInspectCandidate(cand.id)}
                              className="flex items-center gap-2 text-left min-w-0 group"
                            >
                              <span className="w-6 h-6 rounded-full bg-[#EBF5FF] text-[#0A6ED1] text-[10px] font-semibold flex items-center justify-center shrink-0">
                                {getInitials(cand.name)}
                              </span>
                              <span className="text-xs font-semibold text-[#1D2D3E] group-hover:text-[#0A6ED1] truncate">
                                {cand.name}
                              </span>
                            </button>
                          </div>

                          <div className="text-[11px] text-[#556B82] space-y-0.5">
                            <div className="font-mono text-[#0A6ED1] truncate">
                              {req?.code ?? '—'} · {req?.title ?? 'Unassigned'}
                            </div>
                            <div className="truncate tabular-nums">
                              {cand.experienceYears} yrs ·{' '}
                              {cand.skills.slice(0, 2).join(', ')}
                            </div>
                          </div>

                          {/* Stage Move & Contextual Actions */}
                          <div className="pt-2 border-t border-[#EDF1F5] space-y-1.5">
                            <div className="flex items-center justify-between gap-1.5">
                              <select
                                aria-label={`Move ${cand.name} to stage`}
                                value={cand.stage}
                                onChange={(e) =>
                                  onMoveStage(
                                    cand.id,
                                    e.target.value as PipelineStage
                                  )
                                }
                                className="flex-1 min-w-0 px-1.5 py-1 text-[11px] border border-[#DCE3EC] rounded bg-[#F8FAFC] text-[#1D2D3E] focus:outline-none focus:border-[#0A6ED1]"
                              >
                                {PIPELINE_STAGE_ORDER.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>

                              {nextStage && (
                                <button
                                  type="button"
                                  onClick={() => onMoveStage(cand.id, nextStage)}
                                  title={`Advance to ${nextStage}`}
                                  className="px-2 py-1 text-[11px] font-medium text-[#0A6ED1] bg-[#EBF5FF] hover:bg-[#DCEEFF] rounded inline-flex items-center gap-0.5 whitespace-nowrap shrink-0"
                                >
                                  <span>{nextStage}</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              )}
                            </div>

                            {(cand.stage === PipelineStage.Screening ||
                              cand.stage === PipelineStage.Interview) && (
                              <button
                                type="button"
                                onClick={() => onQuickScheduleInterview(cand.id)}
                                className="w-full py-1 px-2 text-[11px] font-medium text-[#354A5F] hover:text-[#0A6ED1] hover:bg-[#F5F7FA] rounded inline-flex items-center justify-center gap-1 transition-colors"
                              >
                                <CalendarPlus className="w-3 h-3" />
                                <span>Schedule Interview</span>
                              </button>
                            )}

                            {(cand.stage === PipelineStage.Interview ||
                              cand.stage === PipelineStage.Offer) && (
                              <button
                                type="button"
                                onClick={() => onQuickCreateOffer(cand.id)}
                                className="w-full py-1 px-2 text-[11px] font-medium text-[#354A5F] hover:text-[#0A6ED1] hover:bg-[#F5F7FA] rounded inline-flex items-center justify-center gap-1 transition-colors"
                              >
                                <FileSignature className="w-3 h-3" />
                                <span>
                                  {cand.stage === PipelineStage.Offer
                                    ? 'Manage Offer'
                                    : 'Generate Offer'}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
