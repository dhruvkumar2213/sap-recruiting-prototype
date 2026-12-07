import React, { useState } from 'react';
import { CheckCircle2, ArrowRight, X } from 'lucide-react';
import { DEPARTMENTS, INTERVIEWERS } from '../data/seedData';
import {
  JobRequisition,
  OfferStatus,
  PipelineStage,
} from '../types/recruiting';
import { formatCurrencyUSD, getTodayISO } from '../utils/storage';

interface WorkflowRunnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingRequisitions: JobRequisition[];
  onCreateRequisition: (input: {
    title: string;
    department: string;
    location: string;
    openings: number;
    hiringManager: string;
  }) => JobRequisition;
  onRegisterCandidate: (input: {
    name: string;
    email: string;
    skills: string[];
    experienceYears: number;
    requisitionId: string;
  }) => string;
  onMoveStage: (candidateId: string, stage: PipelineStage) => void;
  onScheduleInterview: (input: {
    candidateId: string;
    date: string;
    time: string;
    interviewer: string;
    round: string;
  }) => void;
  onGenerateOffer: (input: {
    candidateId: string;
    salary: number;
    joiningDate: string;
    status: OfferStatus;
  }) => string;
  onUpdateOfferStatus: (offerId: string, status: OfferStatus) => void;
}

const STEPS = [
  '1. Requisition',
  '2. Candidate',
  '3. Interview',
  '4. Offer',
  '5. Hire',
];

export function WorkflowRunnerModal({
  isOpen,
  onClose,
  existingRequisitions,
  onCreateRequisition,
  onRegisterCandidate,
  onMoveStage,
  onScheduleInterview,
  onGenerateOffer,
  onUpdateOfferStatus,
}: WorkflowRunnerModalProps) {
  const [step, setStep] = useState(0);

  // Step 1: Requisition state
  const [reqMode, setReqMode] = useState<'create' | 'existing'>('create');
  const [selectedExistingReqId, setSelectedExistingReqId] = useState(
    existingRequisitions[0]?.id || ''
  );
  const [reqTitle, setReqTitle] = useState('Cloud Security Engineer');
  const [reqDept, setReqDept] = useState(DEPARTMENTS[0]);
  const [reqLocation, setReqLocation] = useState('Austin, USA');
  const [reqOpenings, setReqOpenings] = useState('1');
  const [activeReqId, setActiveReqId] = useState('');
  const [activeReqLabel, setActiveReqLabel] = useState('');

  // Step 2: Candidate state
  const [candName, setCandName] = useState('Devon Mercer');
  const [candEmail, setCandEmail] = useState('devon.mercer@example.org');
  const [candSkills, setCandSkills] = useState('Kubernetes, IAM, TypeScript');
  const [candExp, setCandExp] = useState('6');
  const [activeCandidateId, setActiveCandidateId] = useState('');

  // Step 3: Interview state
  const [intDate, setIntDate] = useState(getTodayISO());
  const [intTime, setIntTime] = useState('11:00');
  const [intInterviewer, setIntInterviewer] = useState(INTERVIEWERS[0]);

  // Step 4: Offer state
  const [offerSalary, setOfferSalary] = useState('144000');
  const [offerJoining, setOfferJoining] = useState('2027-02-01');
  const [activeOfferId, setActiveOfferId] = useState('');

  if (!isOpen) return null;

  const resetAndClose = () => {
    setStep(0);
    setActiveReqId('');
    setActiveCandidateId('');
    setActiveOfferId('');
    onClose();
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reqMode === 'existing' && selectedExistingReqId) {
      const found = existingRequisitions.find(
        (r) => r.id === selectedExistingReqId
      );
      if (found) {
        setActiveReqId(found.id);
        setActiveReqLabel(`${found.code} · ${found.title}`);
        setStep(1);
        return;
      }
    }
    const created = onCreateRequisition({
      title: reqTitle.trim() || 'Cloud Security Engineer',
      department: reqDept,
      location: reqLocation.trim() || 'Remote',
      openings: Math.max(1, parseInt(reqOpenings, 10) || 1),
      hiringManager: 'Ananya Krishnan',
    });
    setActiveReqId(created.id);
    setActiveReqLabel(`${created.code} · ${created.title}`);
    setStep(1);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = onRegisterCandidate({
      name: candName.trim() || 'Devon Mercer',
      email: candEmail.trim() || 'devon.mercer@example.org',
      skills: candSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      experienceYears: parseFloat(candExp) || 5,
      requisitionId: activeReqId,
    });
    onMoveStage(id, PipelineStage.Screening);
    setActiveCandidateId(id);
    setStep(2);
  };

  const handleStep3Submit = (e: React.FormEvent) => {
    e.preventDefault();
    onScheduleInterview({
      candidateId: activeCandidateId,
      date: intDate,
      time: intTime,
      interviewer: intInterviewer,
      round: 'Final Panel Interview',
    });
    setStep(3);
  };

  const handleStep4Submit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = onGenerateOffer({
      candidateId: activeCandidateId,
      salary: parseFloat(offerSalary) || 144000,
      joiningDate: offerJoining,
      status: OfferStatus.Extended,
    });
    setActiveOfferId(id);
    setStep(4);
  };

  const handleStep5ConfirmHire = () => {
    onUpdateOfferStatus(activeOfferId, OfferStatus.Accepted);
    setStep(5);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/45 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workflow-runner-title"
    >
      <div className="bg-white border border-[#DCE3EC] rounded-lg w-full max-w-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EDF1F5] flex items-center justify-between">
          <div>
            <h2
              id="workflow-runner-title"
              className="text-base font-semibold text-[#1D2D3E]"
            >
              End-to-End Recruiting Workflow
            </h2>
            <p className="text-xs text-[#556B82] mt-0.5">
              Requisition &rarr; Candidate &rarr; Interview &rarr; Offer &rarr;
              Hire
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close workflow"
            className="p-1.5 text-[#556B82] hover:text-[#1D2D3E] rounded hover:bg-[#F5F7FA]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stepper Bar */}
        <div className="px-6 py-3 bg-[#F8FAFC] border-b border-[#EDF1F5] grid grid-cols-5 gap-2">
          {STEPS.map((label, idx) => {
            const isComplete = step > idx || step === 5;
            const isCurrent = step === idx;
            return (
              <div
                key={label}
                className={`text-xs py-1.5 px-2 rounded text-center font-medium truncate ${
                  isCurrent
                    ? 'bg-[#0A6ED1] text-white'
                    : isComplete
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'text-[#556B82] bg-white border border-[#DCE3EC]'
                }`}
              >
                {label}
              </div>
            );
          })}
        </div>

        <div className="p-6">
          {step === 0 && (
            <form onSubmit={handleStep1Submit} className="space-y-4">
              <div className="flex items-center gap-2 p-1 bg-[#F5F7FA] rounded-md w-fit">
                <button
                  type="button"
                  onClick={() => setReqMode('create')}
                  className={`px-3 py-1.5 text-xs font-medium rounded ${
                    reqMode === 'create'
                      ? 'bg-white text-[#0A6ED1] shadow-xs'
                      : 'text-[#556B82]'
                  }`}
                >
                  Create New Requisition
                </button>
                <button
                  type="button"
                  onClick={() => setReqMode('existing')}
                  className={`px-3 py-1.5 text-xs font-medium rounded ${
                    reqMode === 'existing'
                      ? 'bg-white text-[#0A6ED1] shadow-xs'
                      : 'text-[#556B82]'
                  }`}
                >
                  Use Existing Requisition
                </button>
              </div>

              {reqMode === 'existing' ? (
                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                    Select Open Requisition
                  </label>
                  <select
                    value={selectedExistingReqId}
                    onChange={(e) => setSelectedExistingReqId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md bg-white"
                  >
                    {existingRequisitions.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.code} — {r.title} ({r.department})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#1D2D3E] mb-1">
                      Job Title
                    </label>
                    <input
                      type="text"
                      required
                      value={reqTitle}
                      onChange={(e) => setReqTitle(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1D2D3E] mb-1">
                      Department
                    </label>
                    <select
                      value={reqDept}
                      onChange={(e) => setReqDept(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md bg-white"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1D2D3E] mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      required
                      value={reqLocation}
                      onChange={(e) => setReqLocation(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1D2D3E] mb-1">
                      Openings
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={reqOpenings}
                      onChange={(e) => setReqOpenings(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono border border-[#DCE3EC] rounded-md"
                    />
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-[#EDF1F5] flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md inline-flex items-center gap-1.5"
                >
                  <span>Continue to Candidate</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}

          {step === 1 && (
            <form onSubmit={handleStep2Submit} className="space-y-4">
              <div className="text-xs text-[#556B82]">
                Linked Requisition:{' '}
                <strong className="text-[#0A6ED1]">{activeReqLabel}</strong>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1">
                    Candidate Name
                  </label>
                  <input
                    type="text"
                    required
                    value={candName}
                    onChange={(e) => setCandName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={candEmail}
                    onChange={(e) => setCandEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1">
                    Skills (comma separated)
                  </label>
                  <input
                    type="text"
                    required
                    value={candSkills}
                    onChange={(e) => setCandSkills(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1">
                    Experience (years)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    required
                    value={candExp}
                    onChange={(e) => setCandExp(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-[#DCE3EC] rounded-md"
                  />
                </div>
              </div>
              <div className="pt-3 border-t border-[#EDF1F5] flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md inline-flex items-center gap-1.5"
                >
                  <span>Register &amp; Move to Screening</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleStep3Submit} className="space-y-4">
              <div className="text-xs text-[#556B82]">
                Scheduling interview for{' '}
                <strong className="text-[#1D2D3E]">{candName}</strong> (advances
                stage from Screening &rarr; Interview)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1">
                    Interview Date
                  </label>
                  <input
                    type="date"
                    required
                    value={intDate}
                    onChange={(e) => setIntDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-[#DCE3EC] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1">
                    Time
                  </label>
                  <input
                    type="time"
                    required
                    value={intTime}
                    onChange={(e) => setIntTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-[#DCE3EC] rounded-md"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1">
                    Interviewer
                  </label>
                  <select
                    value={intInterviewer}
                    onChange={(e) => setIntInterviewer(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md bg-white"
                  >
                    {INTERVIEWERS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="pt-3 border-t border-[#EDF1F5] flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md inline-flex items-center gap-1.5"
                >
                  <span>Schedule &amp; Proceed to Offer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleStep4Submit} className="space-y-4">
              <div className="text-xs text-[#556B82]">
                Generating employment offer for{' '}
                <strong className="text-[#1D2D3E]">{candName}</strong> (moves
                stage to Offer)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1">
                    Annual Base Salary (USD)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    step={500}
                    required
                    value={offerSalary}
                    onChange={(e) => setOfferSalary(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-[#DCE3EC] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1">
                    Joining Date
                  </label>
                  <input
                    type="date"
                    required
                    value={offerJoining}
                    onChange={(e) => setOfferJoining(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-[#DCE3EC] rounded-md"
                  />
                </div>
              </div>
              <div className="pt-3 border-t border-[#EDF1F5] flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md inline-flex items-center gap-1.5"
                >
                  <span>Extend Offer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="p-4 bg-[#F8FAFC] border border-[#DCE3EC] rounded-md space-y-2 text-xs">
                <div className="font-semibold text-[#1D2D3E] text-sm">
                  Ready to Confirm Hire
                </div>
                <div className="text-[#556B82]">
                  Requisition: <strong className="text-[#1D2D3E]">{activeReqLabel}</strong>
                </div>
                <div className="text-[#556B82]">
                  Candidate: <strong className="text-[#1D2D3E]">{candName}</strong>
                </div>
                <div className="text-[#556B82] tabular-nums">
                  Extended Offer:{' '}
                  <strong className="text-[#1D2D3E]">
                    {formatCurrencyUSD(parseFloat(offerSalary) || 144000)}
                  </strong>{' '}
                  · Joining {offerJoining}
                </div>
              </div>
              <div className="pt-3 border-t border-[#EDF1F5] flex justify-end">
                <button
                  type="button"
                  onClick={handleStep5ConfirmHire}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-md inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Mark Offer Accepted &amp; Hire</span>
                </button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="py-4 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" />
              <h3 className="text-base font-semibold text-[#1D2D3E]">
                End-to-End Hire Completed
              </h3>
              <p className="text-xs text-[#556B82] max-w-md mx-auto">
                {candName} has been hired for {activeReqLabel}. Both dynamic
                reports (Candidates per Stage and Hires per Department) have
                updated automatically.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md"
                >
                  Return to Workspace
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
