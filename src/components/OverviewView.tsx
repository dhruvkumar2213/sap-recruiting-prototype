import {
  ArrowRight,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Play,
  Users,
} from 'lucide-react';
import {
  ActiveView,
  InterviewStatus,
  OfferStatus,
  PipelineStage,
  RecruitingState,
} from '../types/recruiting';
import { ReportsSection } from './ReportsSection';

interface OverviewViewProps {
  state: RecruitingState;
  onNavigate: (view: ActiveView) => void;
  onSelectStageFilter: (stage: PipelineStage) => void;
  onLaunchWorkflow: () => void;
}

export function OverviewView({
  state,
  onNavigate,
  onSelectStageFilter,
  onLaunchWorkflow,
}: OverviewViewProps) {
  const totalOpenings = state.requisitions.reduce(
    (sum, r) => sum + r.openings,
    0
  );
  const hiredCount = state.candidates.filter(
    (c) => c.stage === PipelineStage.Hired
  ).length;
  const scheduledInterviews = state.interviews.filter(
    (i) => i.status === InterviewStatus.Scheduled
  ).length;
  const activeOffers = state.offers.filter(
    (o) => o.status === OfferStatus.Extended || o.status === OfferStatus.Draft
  ).length;

  return (
    <div className="space-y-6">
      {/* Top KPI Strip - single surface with hairline dividers (no cards-within-cards) */}
      <section className="bg-white border border-[#DCE3EC] rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#EDF1F5]">
        <button
          type="button"
          onClick={() => onNavigate(ActiveView.Requisitions)}
          className="p-5 text-left hover:bg-[#F8FAFC] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A6ED1]"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#556B82]">
            <span>Job Requisitions</span>
            <Briefcase className="w-4 h-4 text-[#0A6ED1]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-[#1D2D3E] tabular-nums">
            {state.requisitions.length}
          </div>
          <div className="mt-1 text-xs text-[#556B82] tabular-nums">
            {totalOpenings} total openings ·{' '}
            {Math.max(0, totalOpenings - hiredCount)} remaining
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate(ActiveView.Candidates)}
          className="p-5 text-left hover:bg-[#F8FAFC] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A6ED1]"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#556B82]">
            <span>Total Candidates</span>
            <Users className="w-4 h-4 text-[#0A6ED1]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-[#1D2D3E] tabular-nums">
            {state.candidates.length}
          </div>
          <div className="mt-1 text-xs text-[#556B82] tabular-nums">
            {
              state.candidates.filter((c) => c.stage === PipelineStage.Applied)
                .length
            }{' '}
            newly applied ·{' '}
            {
              state.candidates.filter(
                (c) => c.stage === PipelineStage.Screening
              ).length
            }{' '}
            in screening
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate(ActiveView.Interviews)}
          className="p-5 text-left hover:bg-[#F8FAFC] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A6ED1]"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#556B82]">
            <span>Interviews Scheduled</span>
            <CalendarClock className="w-4 h-4 text-[#0A6ED1]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-[#1D2D3E] tabular-nums">
            {scheduledInterviews}
          </div>
          <div className="mt-1 text-xs text-[#556B82] tabular-nums">
            {state.interviews.length} total sessions logged
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate(ActiveView.Offers)}
          className="p-5 text-left hover:bg-[#F8FAFC] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A6ED1]"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#556B82]">
            <span>Hires &amp; Open Offers</span>
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-[#15803D] tabular-nums">
            {hiredCount} Hired
          </div>
          <div className="mt-1 text-xs text-[#556B82] tabular-nums">
            {activeOffers} pending offer{activeOffers === 1 ? '' : 's'}
          </div>
        </button>
      </section>

      {/* End-to-End Recruiting Workflow Callout */}
      <section className="bg-white border border-[#DCE3EC] rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-[#1D2D3E]">
            End-to-End Recruiting Workflow
          </h2>
          <p className="text-xs text-[#556B82]">
            Run a complete hiring cycle in one guided sequence: Job Requisition
            &rarr; Candidate Registration &rarr; Interview Scheduling &rarr; Offer
            Generation &rarr; Hire Confirmation.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(ActiveView.Pipeline)}
            className="px-3.5 py-2 text-xs font-medium text-[#0A6ED1] bg-[#EBF5FF] hover:bg-[#DCEEFF] rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
          >
            <span>Open Pipeline Board</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onLaunchWorkflow}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run End-to-End Workflow</span>
          </button>
        </div>
      </section>

      {/* Two Dynamic Reports */}
      <ReportsSection
        state={state}
        onSelectStageFilter={onSelectStageFilter}
      />

      {/* Recent Recruiting Activity Feed */}
      <section className="bg-white border border-[#DCE3EC] rounded-lg p-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#EDF1F5]">
          <h2 className="text-sm font-semibold text-[#1D2D3E]">
            Recent Recruiting Activity
          </h2>
          <span className="text-xs text-[#556B82] tabular-nums">
            Latest {Math.min(6, state.activities.length)} events
          </span>
        </div>
        {state.activities.length === 0 ? (
          <p className="py-6 text-xs text-[#556B82]">
            No activity recorded yet. Create a requisition or move a candidate
            to see updates here.
          </p>
        ) : (
          <ul className="divide-y divide-[#EDF1F5]">
            {state.activities.slice(0, 6).map((act) => (
              <li
                key={act.id}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
              >
                <span className="text-[#1D2D3E]">{act.message}</span>
                <span className="font-mono text-[11px] text-[#556B82] tabular-nums shrink-0">
                  {act.timestamp}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
