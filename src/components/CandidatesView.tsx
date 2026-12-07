import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronRight,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  Candidate,
  PIPELINE_STAGE_ORDER,
  PipelineStage,
  RecruitingState,
} from '../types/recruiting';
import { getInitials } from '../utils/storage';
import { StageIndicator } from './StageIndicator';

interface CandidatesViewProps {
  state: RecruitingState;
  stageFilter: PipelineStage | 'All';
  onStageFilterChange: (stage: PipelineStage | 'All') => void;
  defaultRequisitionId?: string | null;
  openCreateModalSignal?: number;
  onRegisterCandidate: (input: {
    name: string;
    email: string;
    skills: string[];
    experienceYears: number;
    requisitionId: string;
  }) => void;
  onMoveStage: (candidateId: string, newStage: PipelineStage) => void;
  onInspectCandidate: (candidateId: string) => void;
}

export function CandidatesView({
  state,
  stageFilter,
  onStageFilterChange,
  defaultRequisitionId,
  openCreateModalSignal,
  onRegisterCandidate,
  onMoveStage,
  onInspectCandidate,
}: CandidatesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [reqFilter, setReqFilter] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [experience, setExperience] = useState('4');
  const [linkedReqId, setLinkedReqId] = useState(
    defaultRequisitionId || state.requisitions[0]?.id || ''
  );
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (openCreateModalSignal && openCreateModalSignal > 0) {
      setLinkedReqId(defaultRequisitionId || state.requisitions[0]?.id || '');
      setIsModalOpen(true);
    }
  }, [openCreateModalSignal, defaultRequisitionId, state.requisitions]);

  const reqLookup = useMemo(
    () => new Map(state.requisitions.map((r) => [r.id, r])),
    [state.requisitions]
  );

  const filteredCandidates = useMemo(() => {
    return state.candidates.filter((c) => {
      const matchesStage = stageFilter === 'All' || c.stage === stageFilter;
      const matchesReq = reqFilter === 'All' || c.requisitionId === reqFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q));
      return matchesStage && matchesReq && matchesQuery;
    });
  }, [state.candidates, stageFilter, reqFilter, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedExp = parseFloat(experience);
    const skills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!name.trim() || !email.trim() || !linkedReqId) {
      setFormError('Name, email, and linked job requisition are required.');
      return;
    }
    if (skills.length === 0) {
      setFormError('Enter at least one skill (comma separated).');
      return;
    }
    if (Number.isNaN(parsedExp) || parsedExp < 0) {
      setFormError('Enter valid years of experience.');
      return;
    }

    onRegisterCandidate({
      name: name.trim(),
      email: email.trim(),
      skills,
      experienceYears: parsedExp,
      requisitionId: linkedReqId,
    });

    setName('');
    setEmail('');
    setSkillsInput('');
    setExperience('4');
    setFormError('');
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-[#DCE3EC] rounded-lg p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-1 flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#556B82] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search candidates by name, email, or skill..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8FAFC] border border-[#DCE3EC] rounded-md text-[#1D2D3E] placeholder:text-[#788FA6] focus:outline-none focus:border-[#0A6ED1] focus:bg-white"
              />
            </div>

            <select
              value={reqFilter}
              onChange={(e) => setReqFilter(e.target.value)}
              aria-label="Filter by requisition"
              className="px-3 py-2 text-xs bg-[#F8FAFC] border border-[#DCE3EC] rounded-md text-[#1D2D3E] focus:outline-none focus:border-[#0A6ED1] max-w-xs"
            >
              <option value="All">All Requisitions</option>
              {state.requisitions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.code} · {r.title}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setLinkedReqId(state.requisitions[0]?.id || '');
              setIsModalOpen(true);
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" />
            <span>Register Candidate</span>
          </button>
        </div>

        {/* Segmented Stage Filter Bar */}
        <div className="flex items-center gap-1 p-1 bg-[#F5F7FA] rounded-md overflow-x-auto">
          <button
            type="button"
            onClick={() => onStageFilterChange('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              stageFilter === 'All'
                ? 'bg-white text-[#1D2D3E] shadow-xs'
                : 'text-[#556B82] hover:text-[#1D2D3E]'
            }`}
          >
            All ({state.candidates.length})
          </button>
          {PIPELINE_STAGE_ORDER.map((stage) => {
            const count = state.candidates.filter((c) => c.stage === stage).length;
            return (
              <button
                key={stage}
                type="button"
                onClick={() => onStageFilterChange(stage)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  stageFilter === stage
                    ? 'bg-white text-[#0A6ED1] shadow-xs'
                    : 'text-[#556B82] hover:text-[#1D2D3E]'
                }`}
              >
                {stage} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Candidate Directory Table */}
      <div className="bg-white border border-[#DCE3EC] rounded-lg overflow-hidden">
        {filteredCandidates.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="w-8 h-8 text-[#94A3B8] mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-[#1D2D3E]">
              No candidates match your filters
            </h3>
            <p className="text-xs text-[#556B82] mt-1">
              Clear your filters or register a new candidate into the pipeline.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCE3EC] bg-[#F8FAFC] text-[11px] font-semibold text-[#556B82] uppercase tracking-wider">
                  <th className="py-3 px-4">Candidate</th>
                  <th className="py-3 px-4">Linked Requisition</th>
                  <th className="py-3 px-4">Skills</th>
                  <th className="py-3 px-4 text-right">Experience</th>
                  <th className="py-3 px-4">Pipeline Stage</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F5] text-sm">
                {filteredCandidates.map((candidate: Candidate) => {
                  const req = reqLookup.get(candidate.requisitionId);
                  return (
                    <tr
                      key={candidate.id}
                      className="hover:bg-[#F5F7FA] transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#EBF5FF] text-[#0A6ED1] font-display text-xs font-semibold flex items-center justify-center shrink-0">
                            {getInitials(candidate.name)}
                          </div>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onInspectCandidate(candidate.id)}
                              className="font-medium text-[#1D2D3E] hover:text-[#0A6ED1] text-left truncate block"
                            >
                              {candidate.name}
                            </button>
                            <div className="text-xs text-[#556B82] truncate">
                              {candidate.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="text-xs font-medium text-[#1D2D3E]">
                          {req?.title ?? 'Unassigned'}
                        </div>
                        <div className="text-[11px] text-[#556B82] font-mono tabular-nums">
                          {req?.code ?? '—'} · {req?.department ?? '—'}
                        </div>
                      </td>

                      <td className="py-3 px-4 max-w-xs">
                        <div className="text-xs text-[#475569] truncate">
                          {candidate.skills.join(' · ')}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-xs text-[#1D2D3E] tabular-nums whitespace-nowrap">
                        {candidate.experienceYears} yrs
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <StageIndicator stage={candidate.stage} />
                          <select
                            aria-label={`Change stage for ${candidate.name}`}
                            value={candidate.stage}
                            onChange={(e) =>
                              onMoveStage(
                                candidate.id,
                                e.target.value as PipelineStage
                              )
                            }
                            className="ml-1 px-2 py-1 text-xs border border-[#DCE3EC] rounded bg-white text-[#1D2D3E] focus:outline-none focus:border-[#0A6ED1]"
                          >
                            {PIPELINE_STAGE_ORDER.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onInspectCandidate(candidate.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0A6ED1] hover:bg-[#EBF5FF] rounded transition-colors whitespace-nowrap"
                        >
                          <span>Details</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Register Candidate Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="register-cand-title"
        >
          <div className="bg-white border border-[#DCE3EC] rounded-lg w-full max-w-lg shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EDF1F5]">
              <div>
                <h2
                  id="register-cand-title"
                  className="text-base font-semibold text-[#1D2D3E]"
                >
                  Register New Candidate
                </h2>
                <p className="text-xs text-[#556B82] mt-0.5">
                  Candidate will enter the pipeline in Applied stage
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                    Full Name <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Maya Lin"
                    className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md focus:outline-none focus:border-[#0A6ED1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                    Email Address <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g., maya.lin@example.org"
                    className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md focus:outline-none focus:border-[#0A6ED1]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                  Linked Job Requisition <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  value={linkedReqId}
                  onChange={(e) => setLinkedReqId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md bg-white focus:outline-none focus:border-[#0A6ED1]"
                >
                  {state.requisitions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.code} — {r.title} ({r.department})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                    Skills (comma separated) <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                    placeholder="React, TypeScript, Cloud Architecture"
                    className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md focus:outline-none focus:border-[#0A6ED1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                    Experience (yrs) <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={45}
                    step={0.5}
                    required
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#DCE3EC] rounded-md focus:outline-none focus:border-[#0A6ED1]"
                  />
                </div>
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
                  Register Candidate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
