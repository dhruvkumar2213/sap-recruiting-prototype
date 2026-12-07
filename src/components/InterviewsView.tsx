import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  X,
  XCircle,
} from 'lucide-react';
import { INTERVIEWERS } from '../data/seedData';
import { InterviewStatus, RecruitingState } from '../types/recruiting';
import { getInitials, getTodayISO } from '../utils/storage';

interface InterviewsViewProps {
  state: RecruitingState;
  preselectedCandidateId?: string | null;
  openScheduleSignal?: number;
  onScheduleInterview: (input: {
    candidateId: string;
    date: string;
    time: string;
    interviewer: string;
    round: string;
  }) => void;
  onUpdateInterviewStatus: (id: string, status: InterviewStatus) => void;
  onInspectCandidate: (candidateId: string) => void;
}

export function InterviewsView({
  state,
  preselectedCandidateId,
  openScheduleSignal,
  onScheduleInterview,
  onUpdateInterviewStatus,
  onInspectCandidate,
}: InterviewsViewProps) {
  const [statusFilter, setStatusFilter] = useState<InterviewStatus | 'All'>(
    'All'
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [candidateId, setCandidateId] = useState(
    preselectedCandidateId || state.candidates[0]?.id || ''
  );
  const [date, setDate] = useState(getTodayISO());
  const [time, setTime] = useState('10:00');
  const [interviewer, setInterviewer] = useState(INTERVIEWERS[0]);
  const [round, setRound] = useState('Technical & Role Fit Panel');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (openScheduleSignal && openScheduleSignal > 0) {
      setCandidateId(preselectedCandidateId || state.candidates[0]?.id || '');
      setIsModalOpen(true);
    }
  }, [openScheduleSignal, preselectedCandidateId, state.candidates]);

  const candLookup = useMemo(
    () => new Map(state.candidates.map((c) => [c.id, c])),
    [state.candidates]
  );
  const reqLookup = useMemo(
    () => new Map(state.requisitions.map((r) => [r.id, r])),
    [state.requisitions]
  );

  const filteredInterviews = useMemo(() => {
    return [...state.interviews]
      .filter((i) => statusFilter === 'All' || i.status === statusFilter)
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [state.interviews, statusFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateId || !date || !time || !interviewer.trim()) {
      setFormError('Candidate, date, time, and interviewer are required.');
      return;
    }

    onScheduleInterview({
      candidateId,
      date,
      time,
      interviewer: interviewer.trim(),
      round: round.trim() || 'Panel Interview',
    });

    setFormError('');
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-[#DCE3EC] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#F5F7FA] rounded-md overflow-x-auto">
          <button
            type="button"
            onClick={() => setStatusFilter('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              statusFilter === 'All'
                ? 'bg-white text-[#1D2D3E] shadow-xs'
                : 'text-[#556B82] hover:text-[#1D2D3E]'
            }`}
          >
            All ({state.interviews.length})
          </button>
          {Object.values(InterviewStatus).map((status) => {
            const count = state.interviews.filter(
              (i) => i.status === status
            ).length;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  statusFilter === status
                    ? 'bg-white text-[#0A6ED1] shadow-xs'
                    : 'text-[#556B82] hover:text-[#1D2D3E]'
                }`}
              >
                {status} ({count})
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            setCandidateId(state.candidates[0]?.id || '');
            setIsModalOpen(true);
          }}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
        >
          <CalendarPlus className="w-4 h-4" />
          <span>Schedule Interview</span>
        </button>
      </div>

      {/* Interviews Table */}
      <div className="bg-white border border-[#DCE3EC] rounded-lg overflow-hidden">
        {filteredInterviews.length === 0 ? (
          <div className="p-10 text-center">
            <CalendarClock className="w-8 h-8 text-[#94A3B8] mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-[#1D2D3E]">
              No interviews found
            </h3>
            <p className="text-xs text-[#556B82] mt-1">
              Schedule an interview with a candidate to coordinate with hiring
              managers.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCE3EC] bg-[#F8FAFC] text-[11px] font-semibold text-[#556B82] uppercase tracking-wider">
                  <th className="py-3 px-4">Date &amp; Time</th>
                  <th className="py-3 px-4">Candidate</th>
                  <th className="py-3 px-4">Requisition</th>
                  <th className="py-3 px-4">Interviewer &amp; Round</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F5] text-sm">
                {filteredInterviews.map((interview) => {
                  const cand = candLookup.get(interview.candidateId);
                  const req = reqLookup.get(interview.requisitionId);
                  return (
                    <tr
                      key={interview.id}
                      className="hover:bg-[#F5F7FA] transition-colors"
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono text-xs font-semibold text-[#1D2D3E] tabular-nums">
                          {interview.date}
                        </div>
                        <div className="font-mono text-[11px] text-[#556B82] tabular-nums">
                          {interview.time}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        {cand ? (
                          <button
                            type="button"
                            onClick={() => onInspectCandidate(cand.id)}
                            className="flex items-center gap-2.5 text-left group"
                          >
                            <span className="w-7 h-7 rounded-full bg-[#EBF5FF] text-[#0A6ED1] text-[11px] font-semibold flex items-center justify-center shrink-0">
                              {getInitials(cand.name)}
                            </span>
                            <div>
                              <div className="text-xs font-semibold text-[#1D2D3E] group-hover:text-[#0A6ED1]">
                                {cand.name}
                              </div>
                              <div className="text-[11px] text-[#556B82]">
                                Stage: {cand.stage}
                              </div>
                            </div>
                          </button>
                        ) : (
                          <span className="text-xs text-[#556B82]">
                            Unknown Candidate
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <div className="text-xs font-medium text-[#1D2D3E]">
                          {req?.title ?? '—'}
                        </div>
                        <div className="font-mono text-[11px] text-[#556B82] tabular-nums">
                          {req?.code ?? '—'}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="text-xs font-medium text-[#1D2D3E]">
                          {interview.interviewer}
                        </div>
                        <div className="text-[11px] text-[#556B82]">
                          {interview.round}
                        </div>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        {interview.status === InterviewStatus.Scheduled && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0A6ED1]">
                            <CalendarClock className="w-3.5 h-3.5" />
                            <span>Scheduled</span>
                          </span>
                        )}
                        {interview.status === InterviewStatus.Completed && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Completed</span>
                          </span>
                        )}
                        {interview.status === InterviewStatus.Cancelled && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Cancelled</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {interview.status === InterviewStatus.Scheduled ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateInterviewStatus(
                                  interview.id,
                                  InterviewStatus.Completed
                                )
                              }
                              className="px-2.5 py-1 text-xs font-medium text-[#15803D] bg-[#F0FDF4] hover:bg-[#DCFCE7] rounded transition-colors"
                            >
                              Complete
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateInterviewStatus(
                                  interview.id,
                                  InterviewStatus.Cancelled
                                )
                              }
                              className="px-2.5 py-1 text-xs font-medium text-[#556B82] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-[#94A3B8]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Schedule Interview Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="schedule-interview-title"
        >
          <div className="bg-white border border-[#DCE3EC] rounded-lg w-full max-w-lg shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EDF1F5]">
              <div>
                <h2
                  id="schedule-interview-title"
                  className="text-base font-semibold text-[#1D2D3E]"
                >
                  Schedule Candidate Interview
                </h2>
                <p className="text-xs text-[#556B82] mt-0.5">
                  Candidates in Applied or Screening automatically advance to
                  Interview stage
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 text-[#556B82] hover:text-[#1D2D3E] rounded hover:bg-[#F5F7FA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-md">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                  Candidate <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  value={candidateId}
                  onChange={(e) => setCandidateId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md bg-white focus:outline-none focus:border-[#0A6ED1]"
                >
                  {state.candidates.map((c) => {
                    const req = reqLookup.get(c.requisitionId);
                    return (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.stage}) — {req?.code ?? 'Unassigned'}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                    Interview Date <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-[#DCE3EC] rounded-md focus:outline-none focus:border-[#0A6ED1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                    Time <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-[#DCE3EC] rounded-md focus:outline-none focus:border-[#0A6ED1]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                  Interviewer <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  value={interviewer}
                  onChange={(e) => setInterviewer(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md bg-white focus:outline-none focus:border-[#0A6ED1]"
                >
                  {INTERVIEWERS.map((person) => (
                    <option key={person} value={person}>
                      {person}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                  Interview Round
                </label>
                <input
                  type="text"
                  value={round}
                  onChange={(e) => setRound(e.target.value)}
                  placeholder="e.g., Hiring Manager Final Panel"
                  className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md focus:outline-none focus:border-[#0A6ED1]"
                />
              </div>

              <div className="pt-3 border-t border-[#EDF1F5] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#475569] hover:bg-[#F5F7FA] rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md transition-colors"
                >
                  Confirm Interview
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
