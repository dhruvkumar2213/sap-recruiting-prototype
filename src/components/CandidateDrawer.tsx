import {
  CalendarPlus,
  CheckCircle2,
  FileSignature,
  Mail,
  X,
} from 'lucide-react';
import {
  ACTIVE_PROGRESSION_STAGES,
  OfferStatus,
  PIPELINE_STAGE_ORDER,
  PipelineStage,
  RecruitingState,
} from '../types/recruiting';
import { formatCurrencyUSD, getInitials } from '../utils/storage';
import { OfferStatusIndicator, StageIndicator } from './StageIndicator';

interface CandidateDrawerProps {
  candidateId: string | null;
  state: RecruitingState;
  onClose: () => void;
  onMoveStage: (candidateId: string, newStage: PipelineStage) => void;
  onScheduleInterview: (candidateId: string) => void;
  onGenerateOffer: (candidateId: string) => void;
  onUpdateOfferStatus: (offerId: string, status: OfferStatus) => void;
}

export function CandidateDrawer({
  candidateId,
  state,
  onClose,
  onMoveStage,
  onScheduleInterview,
  onGenerateOffer,
  onUpdateOfferStatus,
}: CandidateDrawerProps) {
  if (!candidateId) return null;

  const candidate = state.candidates.find((c) => c.id === candidateId);
  if (!candidate) return null;

  const req = state.requisitions.find((r) => r.id === candidate.requisitionId);
  const interviews = state.interviews.filter(
    (i) => i.candidateId === candidate.id
  );
  const offer = state.offers.find((o) => o.candidateId === candidate.id);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/40 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="candidate-drawer-title"
    >
      <div className="w-full max-w-xl bg-white h-full border-l border-[#DCE3EC] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EDF1F5] flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-[#EBF5FF] text-[#0A6ED1] font-display text-sm font-bold flex items-center justify-center shrink-0">
              {getInitials(candidate.name)}
            </div>
            <div className="min-w-0">
              <h2
                id="candidate-drawer-title"
                className="text-base font-semibold text-[#1D2D3E] truncate"
              >
                {candidate.name}
              </h2>
              <div className="flex items-center gap-2 text-xs text-[#556B82] mt-0.5">
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{candidate.email}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close candidate profile"
            className="p-1.5 text-[#556B82] hover:text-[#1D2D3E] rounded hover:bg-[#F5F7FA]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Linked Requisition & Key Profile Details */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#556B82] uppercase tracking-wider">
                Application Summary
              </span>
              <StageIndicator stage={candidate.stage} />
            </div>

            <div className="grid grid-cols-2 gap-4 py-3 border-y border-[#EDF1F5] text-xs">
              <div>
                <div className="text-[#556B82]">Job Requisition</div>
                <div className="mt-1 font-semibold text-[#1D2D3E]">
                  {req?.title ?? 'Unassigned'}
                </div>
                <div className="font-mono text-[11px] text-[#0A6ED1]">
                  {req?.code ?? '—'} · {req?.department ?? '—'}
                </div>
              </div>

              <div>
                <div className="text-[#556B82]">Experience &amp; Applied</div>
                <div className="mt-1 font-mono font-semibold text-[#1D2D3E] tabular-nums">
                  {candidate.experienceYears} years
                </div>
                <div className="text-[11px] text-[#556B82] tabular-nums">
                  Applied {candidate.appliedAt} · {candidate.source}
                </div>
              </div>
            </div>

            <div className="text-xs">
              <div className="text-[#556B82] mb-1">Verified Skills</div>
              <div className="text-[#1D2D3E] font-medium">
                {candidate.skills.join(' · ')}
              </div>
            </div>
          </section>

          {/* Pipeline Stage Progression */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[#556B82] uppercase tracking-wider">
                Pipeline Stage Movement
              </h3>
              <select
                aria-label="Move candidate stage"
                value={candidate.stage}
                onChange={(e) =>
                  onMoveStage(candidate.id, e.target.value as PipelineStage)
                }
                className="px-2.5 py-1 text-xs border border-[#DCE3EC] rounded bg-white text-[#1D2D3E] focus:outline-none focus:border-[#0A6ED1]"
              >
                {PIPELINE_STAGE_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {ACTIVE_PROGRESSION_STAGES.map((st) => {
                const isActive = candidate.stage === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onMoveStage(candidate.id, st)}
                    className={`py-2 px-2 text-xs font-medium rounded border text-center transition-colors ${
                      isActive
                        ? 'bg-[#0A6ED1] border-[#0A6ED1] text-white'
                        : 'bg-[#F8FAFC] border-[#DCE3EC] text-[#475569] hover:border-[#0A6ED1] hover:text-[#0A6ED1]'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Interviews Section */}
          <section className="space-y-3 pt-2 border-t border-[#EDF1F5]">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[#556B82] uppercase tracking-wider">
                Interviews ({interviews.length})
              </h3>
              <button
                type="button"
                onClick={() => onScheduleInterview(candidate.id)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0A6ED1] hover:underline"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                <span>Schedule Interview</span>
              </button>
            </div>

            {interviews.length === 0 ? (
              <p className="text-xs text-[#556B82]">
                No interviews scheduled yet.
              </p>
            ) : (
              <ul className="divide-y divide-[#EDF1F5] border border-[#DCE3EC] rounded-md">
                {interviews.map((int) => (
                  <li
                    key={int.id}
                    className="p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-medium text-[#1D2D3E]">
                        {int.round}
                      </div>
                      <div className="text-[#556B82] mt-0.5">
                        {int.interviewer}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono font-medium text-[#1D2D3E] tabular-nums">
                        {int.date} · {int.time}
                      </div>
                      <div className="text-[11px] text-[#556B82]">
                        {int.status}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Offer Section */}
          <section className="space-y-3 pt-2 border-t border-[#EDF1F5]">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[#556B82] uppercase tracking-wider">
                Employment Offer
              </h3>
              {!offer && (
                <button
                  type="button"
                  onClick={() => onGenerateOffer(candidate.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#0A6ED1] hover:underline"
                >
                  <FileSignature className="w-3.5 h-3.5" />
                  <span>Generate Offer</span>
                </button>
              )}
            </div>

            {!offer ? (
              <p className="text-xs text-[#556B82]">
                No offer generated for this candidate yet.
              </p>
            ) : (
              <div className="p-4 border border-[#DCE3EC] rounded-md bg-[#F8FAFC] space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-[#1D2D3E] tabular-nums">
                    {formatCurrencyUSD(offer.salary)} / yr
                  </span>
                  <OfferStatusIndicator status={offer.status} />
                </div>
                <div className="text-[#556B82] tabular-nums">
                  Joining Date: <strong className="text-[#1D2D3E]">{offer.joiningDate}</strong>
                </div>
                {offer.status !== OfferStatus.Accepted && (
                  <div className="pt-2 border-t border-[#EDF1F5] flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateOfferStatus(offer.id, OfferStatus.Accepted)
                      }
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Accept Offer &amp; Hire</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#EDF1F5] bg-[#F8FAFC] flex items-center justify-between">
          <button
            type="button"
            onClick={() => onMoveStage(candidate.id, PipelineStage.Rejected)}
            className="px-3 py-1.5 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] rounded transition-colors"
          >
            Mark Rejected
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-[#1D2D3E] border border-[#DCE3EC] bg-white hover:bg-[#F5F7FA] rounded transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
