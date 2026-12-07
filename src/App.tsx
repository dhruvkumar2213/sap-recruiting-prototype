import { useEffect, useState } from 'react';
import {
  Briefcase,
  CalendarClock,
  FileSignature,
  Kanban,
  LayoutDashboard,
  Menu,
  Play,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { CandidateDrawer } from './components/CandidateDrawer';
import { InterviewsView } from './components/InterviewsView';
import { OffersView } from './components/OffersView';
import { OverviewView } from './components/OverviewView';
import { PipelineBoardView } from './components/PipelineBoardView';
import { RequisitionsView } from './components/RequisitionsView';
import { CandidatesView } from './components/CandidatesView';
import { WorkflowRunnerModal } from './components/WorkflowRunnerModal';
import {
  ActiveView,
  Candidate,
  Interview,
  InterviewStatus,
  JobRequisition,
  Offer,
  OfferStatus,
  PipelineStage,
  RecruitingActivity,
  RecruitingState,
} from './types/recruiting';
import {
  getTimestampNow,
  getTodayISO,
  loadRecruitingState,
  resetRecruitingState,
  saveRecruitingState,
} from './utils/storage';

const VIEW_LABELS: Record<ActiveView, string> = {
  [ActiveView.Overview]: 'Overview & Reports',
  [ActiveView.Requisitions]: 'Job Requisitions',
  [ActiveView.Candidates]: 'Candidates',
  [ActiveView.Pipeline]: 'Talent Pipeline',
  [ActiveView.Interviews]: 'Interviews',
  [ActiveView.Offers]: 'Offers',
};

export default function App() {
  const [state, setState] = useState<RecruitingState>(() =>
    loadRecruitingState()
  );
  const [activeView, setActiveView] = useState<ActiveView>(ActiveView.Overview);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Cross-view contextual filters and modal signals
  const [candidateStageFilter, setCandidateStageFilter] = useState<
    PipelineStage | 'All'
  >('All');
  const [pipelineReqFilter, setPipelineReqFilter] = useState<string>('All');
  const [prefillCandReqId, setPrefillCandReqId] = useState<string | null>(null);
  const [openCandidateModalSignal, setOpenCandidateModalSignal] = useState(0);
  const [preselectedCandidateId, setPreselectedCandidateId] = useState<
    string | null
  >(null);
  const [openInterviewSignal, setOpenInterviewSignal] = useState(0);
  const [openOfferSignal, setOpenOfferSignal] = useState(0);
  const [inspectedCandidateId, setInspectedCandidateId] = useState<
    string | null
  >(null);
  const [workflowModalOpen, setWorkflowModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveRecruitingState(state);
  }, [state]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const appendActivity = (
    prev: RecruitingState,
    message: string,
    category: RecruitingActivity['category']
  ): RecruitingActivity[] => {
    const entry: RecruitingActivity = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: getTimestampNow(),
      message,
      category,
    };
    return [entry, ...prev.activities].slice(0, 30);
  };

  // Feature 1: Job requisition creation
  const handleCreateRequisition = (input: {
    title: string;
    department: string;
    location: string;
    openings: number;
    hiringManager: string;
  }): JobRequisition => {
    const nextNum = 1041 + state.requisitions.length;
    const newReq: JobRequisition = {
      id: `req-${Date.now()}`,
      code: `REQ-${nextNum}`,
      title: input.title,
      department: input.department,
      location: input.location,
      openings: input.openings,
      hiringManager: input.hiringManager,
      createdAt: getTodayISO(),
      status: 'Open',
    };

    setState((prev) => ({
      ...prev,
      requisitions: [newReq, ...prev.requisitions],
      activities: appendActivity(
        prev,
        `Created job requisition ${newReq.code}: ${newReq.title} (${newReq.department})`,
        'requisition'
      ),
    }));
    setToastMessage(`Created requisition ${newReq.code} · ${newReq.title}`);
    return newReq;
  };

  // Feature 2: Candidate registration
  const handleRegisterCandidate = (input: {
    name: string;
    email: string;
    skills: string[];
    experienceYears: number;
    requisitionId: string;
  }): string => {
    const newId = `cand-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const newCandidate: Candidate = {
      id: newId,
      name: input.name,
      email: input.email,
      skills: input.skills,
      experienceYears: input.experienceYears,
      requisitionId: input.requisitionId,
      stage: PipelineStage.Applied,
      appliedAt: getTodayISO(),
      source: 'Recruiter Registration',
    };

    setState((prev) => {
      const req = prev.requisitions.find((r) => r.id === input.requisitionId);
      return {
        ...prev,
        candidates: [newCandidate, ...prev.candidates],
        activities: appendActivity(
          prev,
          `Registered candidate ${newCandidate.name} for ${req?.code ?? 'Requisition'}`,
          'candidate'
        ),
      };
    });
    setToastMessage(`Registered ${input.name} in Applied stage`);
    return newId;
  };

  // Feature 3: Pipeline stage movement
  const handleMoveStage = (candidateId: string, newStage: PipelineStage) => {
    setState((prev) => {
      const target = prev.candidates.find((c) => c.id === candidateId);
      if (!target || target.stage === newStage) return prev;
      const updatedCandidates = prev.candidates.map((c) =>
        c.id === candidateId ? { ...c, stage: newStage } : c
      );
      return {
        ...prev,
        candidates: updatedCandidates,
        activities: appendActivity(
          prev,
          `Moved ${target.name} from ${target.stage} to ${newStage}`,
          'stage'
        ),
      };
    });
    setToastMessage(`Updated candidate stage to ${newStage}`);
  };

  // Feature 4: Interview scheduling
  const handleScheduleInterview = (input: {
    candidateId: string;
    date: string;
    time: string;
    interviewer: string;
    round: string;
  }) => {
    setState((prev) => {
      const cand = prev.candidates.find((c) => c.id === input.candidateId);
      if (!cand) return prev;

      const newInterview: Interview = {
        id: `int-${Date.now()}`,
        candidateId: cand.id,
        requisitionId: cand.requisitionId,
        date: input.date,
        time: input.time,
        interviewer: input.interviewer,
        round: input.round,
        status: InterviewStatus.Scheduled,
      };

      const shouldAdvanceToInterview =
        cand.stage === PipelineStage.Applied ||
        cand.stage === PipelineStage.Screening;

      const updatedCandidates = shouldAdvanceToInterview
        ? prev.candidates.map((c) =>
            c.id === cand.id ? { ...c, stage: PipelineStage.Interview } : c
          )
        : prev.candidates;

      return {
        ...prev,
        candidates: updatedCandidates,
        interviews: [newInterview, ...prev.interviews],
        activities: appendActivity(
          prev,
          `Scheduled ${input.round} for ${cand.name} on ${input.date} at ${input.time}`,
          'interview'
        ),
      };
    });
    setToastMessage(`Interview scheduled for ${input.date} at ${input.time}`);
  };

  const handleUpdateInterviewStatus = (
    interviewId: string,
    status: InterviewStatus
  ) => {
    setState((prev) => {
      const target = prev.interviews.find((i) => i.id === interviewId);
      if (!target) return prev;
      const cand = prev.candidates.find((c) => c.id === target.candidateId);
      return {
        ...prev,
        interviews: prev.interviews.map((i) =>
          i.id === interviewId ? { ...i, status } : i
        ),
        activities: appendActivity(
          prev,
          `Marked interview for ${cand?.name ?? 'Candidate'} as ${status}`,
          'interview'
        ),
      };
    });
  };

  // Feature 5: Offer generation & status sync
  const handleGenerateOffer = (input: {
    candidateId: string;
    salary: number;
    joiningDate: string;
    status: OfferStatus;
  }): string => {
    const offerId = `off-${Date.now()}`;
    setState((prev) => {
      const cand = prev.candidates.find((c) => c.id === input.candidateId);
      if (!cand) return prev;

      const newOffer: Offer = {
        id: offerId,
        candidateId: cand.id,
        requisitionId: cand.requisitionId,
        salary: input.salary,
        currency: 'USD',
        joiningDate: input.joiningDate,
        status: input.status,
        generatedAt: getTodayISO(),
      };

      let nextStage = cand.stage;
      if (input.status === OfferStatus.Accepted) {
        nextStage = PipelineStage.Hired;
      } else if (input.status === OfferStatus.Declined) {
        nextStage = PipelineStage.Rejected;
      } else if (
        cand.stage !== PipelineStage.Hired &&
        cand.stage !== PipelineStage.Rejected
      ) {
        nextStage = PipelineStage.Offer;
      }

      const updatedCandidates = prev.candidates.map((c) =>
        c.id === cand.id ? { ...c, stage: nextStage } : c
      );

      // Replace existing offer for the same candidate if regenerating, or prepend
      const filteredOffers = prev.offers.filter(
        (o) => o.candidateId !== cand.id
      );

      return {
        ...prev,
        candidates: updatedCandidates,
        offers: [newOffer, ...filteredOffers],
        activities: appendActivity(
          prev,
          `Generated ${input.status} offer ($${input.salary.toLocaleString()}) for ${cand.name}`,
          'offer'
        ),
      };
    });
    setToastMessage(`Offer saved (${input.status})`);
    return offerId;
  };

  const handleUpdateOfferStatus = (offerId: string, status: OfferStatus) => {
    setState((prev) => {
      const offer = prev.offers.find((o) => o.id === offerId);
      if (!offer) return prev;
      const cand = prev.candidates.find((c) => c.id === offer.candidateId);

      const updatedOffers = prev.offers.map((o) =>
        o.id === offerId ? { ...o, status } : o
      );

      let updatedCandidates = prev.candidates;
      if (status === OfferStatus.Accepted) {
        updatedCandidates = prev.candidates.map((c) =>
          c.id === offer.candidateId ? { ...c, stage: PipelineStage.Hired } : c
        );
      } else if (status === OfferStatus.Declined) {
        updatedCandidates = prev.candidates.map((c) =>
          c.id === offer.candidateId
            ? { ...c, stage: PipelineStage.Rejected }
            : c
        );
      } else if (status === OfferStatus.Extended) {
        updatedCandidates = prev.candidates.map((c) =>
          c.id === offer.candidateId ? { ...c, stage: PipelineStage.Offer } : c
        );
      }

      return {
        ...prev,
        offers: updatedOffers,
        candidates: updatedCandidates,
        activities: appendActivity(
          prev,
          status === OfferStatus.Accepted
            ? `Offer accepted by ${cand?.name ?? 'Candidate'} — moved to Hired`
            : `Updated offer for ${cand?.name ?? 'Candidate'} to ${status}`,
          'offer'
        ),
      };
    });
    setToastMessage(
      status === OfferStatus.Accepted
        ? 'Offer accepted — candidate moved to Hired'
        : `Offer status updated to ${status}`
    );
  };

  const handleResetDemo = () => {
    const fresh = resetRecruitingState();
    setState(fresh);
    setCandidateStageFilter('All');
    setPipelineReqFilter('All');
    setInspectedCandidateId(null);
    setToastMessage('Reset synthetic recruiting data to initial snapshot');
  };

  const navItems = [
    {
      id: ActiveView.Overview,
      label: 'Overview & Reports',
      icon: LayoutDashboard,
      count: null,
    },
    {
      id: ActiveView.Requisitions,
      label: 'Job Requisitions',
      icon: Briefcase,
      count: state.requisitions.length,
    },
    {
      id: ActiveView.Candidates,
      label: 'Candidates',
      icon: Users,
      count: state.candidates.length,
    },
    {
      id: ActiveView.Pipeline,
      label: 'Talent Pipeline',
      icon: Kanban,
      count: state.candidates.filter(
        (c) =>
          c.stage !== PipelineStage.Hired && c.stage !== PipelineStage.Rejected
      ).length,
    },
    {
      id: ActiveView.Interviews,
      label: 'Interviews',
      icon: CalendarClock,
      count: state.interviews.filter(
        (i) => i.status === InterviewStatus.Scheduled
      ).length,
    },
    {
      id: ActiveView.Offers,
      label: 'Offers',
      icon: FileSignature,
      count: state.offers.length,
    },
  ];

  const handleNavClick = (view: ActiveView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#1D2D3E]">
      {/* Mandatory Top Prototype Banner */}
      <div className="bg-[#0B4A8B] text-white px-4 py-1.5 flex items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2 font-medium">
          <span>Simulated prototype - synthetic data</span>
        </div>
        <button
          type="button"
          onClick={handleResetDemo}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-white/90 hover:text-white underline underline-offset-2 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      {/* Main Enterprise Shell: Left Sidebar + Workspace */}
      <div className="flex-1 flex min-h-0">
        {/* Mobile Sidebar Backdrop */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-30 bg-[#0F172A]/40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Left Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-[#DCE3EC] flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div>
            {/* Enterprise Brand Mark */}
            <div className="h-14 px-5 border-b border-[#EDF1F5] flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded bg-[#0A6ED1] text-white font-display text-xs font-bold flex items-center justify-center shrink-0">
                  SF
                </div>
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-[#1D2D3E] truncate">
                    SuccessFactors
                  </div>
                  <div className="text-[11px] text-[#556B82] truncate">
                    Recruiting Management
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="lg:hidden p-1 text-[#556B82] hover:text-[#1D2D3E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sidebar Navigation */}
            <nav
              aria-label="Recruiting module navigation"
              className="p-3 space-y-1"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full px-3 py-2.5 rounded-md text-xs font-medium flex items-center justify-between transition-colors ${
                      isActive
                        ? 'bg-[#EBF5FF] text-[#0A6ED1] font-semibold'
                        : 'text-[#354A5F] hover:bg-[#F5F7FA] hover:text-[#1D2D3E]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#0A6ED1]' : 'text-[#556B82]'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.count !== null && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          isActive ? 'text-[#0A6ED1]' : 'text-[#556B82]'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Bottom Workflow Shortcut */}
          <div className="p-4 border-t border-[#EDF1F5]">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setWorkflowModalOpen(true);
              }}
              className="w-full py-2.5 px-3 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              <span>End-to-End Workflow</span>
            </button>
          </div>
        </aside>

        {/* Right Workspace Column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Bar */}
          <header className="h-14 bg-white border-b border-[#DCE3EC] px-4 lg:px-6 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-1.5 text-[#354A5F] hover:bg-[#F5F7FA] rounded"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 text-xs text-[#556B82] min-w-0">
                <span className="hidden sm:inline whitespace-nowrap">
                  Recruiting
                </span>
                <span className="hidden sm:inline" aria-hidden="true">
                  /
                </span>
                <h1 className="font-display text-sm font-semibold text-[#1D2D3E] truncate">
                  {VIEW_LABELS[activeView]}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setWorkflowModalOpen(true)}
                className="px-3.5 py-1.5 text-xs font-semibold text-[#0A6ED1] border border-[#0A6ED1] hover:bg-[#EBF5FF] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Guided Hire Flow
              </button>

              <div className="hidden sm:flex items-center gap-2.5 pl-4 border-l border-[#EDF1F5]">
                <div className="w-7 h-7 rounded-full bg-[#1D2D3E] text-white text-[11px] font-semibold flex items-center justify-center">
                  TA
                </div>
                <div className="text-xs leading-tight">
                  <div className="font-medium text-[#1D2D3E]">
                    Talent Admin
                  </div>
                  <div className="text-[11px] text-[#556B82]">
                    Global Recruiting
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Main Content Viewport */}
          <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
            {activeView === ActiveView.Overview && (
              <OverviewView
                state={state}
                onNavigate={setActiveView}
                onSelectStageFilter={(stage) => {
                  setCandidateStageFilter(stage);
                  setActiveView(ActiveView.Candidates);
                }}
                onLaunchWorkflow={() => setWorkflowModalOpen(true)}
              />
            )}

            {activeView === ActiveView.Requisitions && (
              <RequisitionsView
                state={state}
                onCreateRequisition={handleCreateRequisition}
                onOpenPipelineForReq={(reqId) => {
                  setPipelineReqFilter(reqId);
                  setActiveView(ActiveView.Pipeline);
                }}
                onRegisterCandidateForReq={(reqId) => {
                  setPrefillCandReqId(reqId);
                  setActiveView(ActiveView.Candidates);
                  setOpenCandidateModalSignal((n) => n + 1);
                }}
              />
            )}

            {activeView === ActiveView.Candidates && (
              <CandidatesView
                state={state}
                stageFilter={candidateStageFilter}
                onStageFilterChange={setCandidateStageFilter}
                defaultRequisitionId={prefillCandReqId}
                openCreateModalSignal={openCandidateModalSignal}
                onRegisterCandidate={handleRegisterCandidate}
                onMoveStage={handleMoveStage}
                onInspectCandidate={setInspectedCandidateId}
              />
            )}

            {activeView === ActiveView.Pipeline && (
              <PipelineBoardView
                state={state}
                selectedRequisitionId={pipelineReqFilter}
                onSelectRequisitionId={setPipelineReqFilter}
                onMoveStage={handleMoveStage}
                onInspectCandidate={setInspectedCandidateId}
                onQuickScheduleInterview={(candId) => {
                  setPreselectedCandidateId(candId);
                  setActiveView(ActiveView.Interviews);
                  setOpenInterviewSignal((n) => n + 1);
                }}
                onQuickCreateOffer={(candId) => {
                  setPreselectedCandidateId(candId);
                  setActiveView(ActiveView.Offers);
                  setOpenOfferSignal((n) => n + 1);
                }}
              />
            )}

            {activeView === ActiveView.Interviews && (
              <InterviewsView
                state={state}
                preselectedCandidateId={preselectedCandidateId}
                openScheduleSignal={openInterviewSignal}
                onScheduleInterview={handleScheduleInterview}
                onUpdateInterviewStatus={handleUpdateInterviewStatus}
                onInspectCandidate={setInspectedCandidateId}
              />
            )}

            {activeView === ActiveView.Offers && (
              <OffersView
                state={state}
                preselectedCandidateId={preselectedCandidateId}
                openOfferSignal={openOfferSignal}
                onGenerateOffer={handleGenerateOffer}
                onUpdateOfferStatus={handleUpdateOfferStatus}
                onInspectCandidate={setInspectedCandidateId}
              />
            )}
          </main>
        </div>
      </div>

      {/* Candidate Detail Slide-Over Drawer */}
      <CandidateDrawer
        candidateId={inspectedCandidateId}
        state={state}
        onClose={() => setInspectedCandidateId(null)}
        onMoveStage={handleMoveStage}
        onScheduleInterview={(candId) => {
          setInspectedCandidateId(null);
          setPreselectedCandidateId(candId);
          setActiveView(ActiveView.Interviews);
          setOpenInterviewSignal((n) => n + 1);
        }}
        onGenerateOffer={(candId) => {
          setInspectedCandidateId(null);
          setPreselectedCandidateId(candId);
          setActiveView(ActiveView.Offers);
          setOpenOfferSignal((n) => n + 1);
        }}
        onUpdateOfferStatus={handleUpdateOfferStatus}
      />

      {/* Guided End-to-End Recruiting Workflow Modal */}
      <WorkflowRunnerModal
        isOpen={workflowModalOpen}
        onClose={() => setWorkflowModalOpen(false)}
        existingRequisitions={state.requisitions}
        onCreateRequisition={handleCreateRequisition}
        onRegisterCandidate={handleRegisterCandidate}
        onMoveStage={handleMoveStage}
        onScheduleInterview={handleScheduleInterview}
        onGenerateOffer={handleGenerateOffer}
        onUpdateOfferStatus={handleUpdateOfferStatus}
      />

      {/* Non-intrusive Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#1D2D3E] text-white px-4 py-2.5 rounded-md shadow-lg text-xs font-medium border border-[#354A5F]"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
