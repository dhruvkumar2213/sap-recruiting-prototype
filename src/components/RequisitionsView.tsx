import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  MapPin,
  Plus,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { DEPARTMENTS } from '../data/seedData';
import {
  JobRequisition,
  PipelineStage,
  RecruitingState,
} from '../types/recruiting';

interface RequisitionsViewProps {
  state: RecruitingState;
  onCreateRequisition: (input: {
    title: string;
    department: string;
    location: string;
    openings: number;
    hiringManager: string;
  }) => void;
  onOpenPipelineForReq: (reqId: string) => void;
  onRegisterCandidateForReq: (reqId: string) => void;
}

export function RequisitionsView({
  state,
  onCreateRequisition,
  onOpenPipelineForReq,
  onRegisterCandidateForReq,
}: RequisitionsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [location, setLocation] = useState('');
  const [openings, setOpenings] = useState('1');
  const [hiringManager, setHiringManager] = useState('');
  const [formError, setFormError] = useState('');

  const allDepartments = useMemo(() => {
    const set = new Set<string>(DEPARTMENTS);
    state.requisitions.forEach((r) => set.add(r.department));
    return Array.from(set);
  }, [state.requisitions]);

  const filteredRequisitions = useMemo(() => {
    return state.requisitions.filter((req) => {
      const matchesDept =
        deptFilter === 'All' || req.department === deptFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        req.title.toLowerCase().includes(q) ||
        req.code.toLowerCase().includes(q) ||
        req.location.toLowerCase().includes(q) ||
        req.department.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [state.requisitions, deptFilter, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedOpenings = parseInt(openings, 10);
    if (!title.trim() || !location.trim() || !department.trim()) {
      setFormError('Please enter job title, department, and location.');
      return;
    }
    if (Number.isNaN(parsedOpenings) || parsedOpenings < 1) {
      setFormError('Openings must be at least 1.');
      return;
    }

    onCreateRequisition({
      title: title.trim(),
      department: department.trim(),
      location: location.trim(),
      openings: parsedOpenings,
      hiringManager: hiringManager.trim() || 'HR Recruiting Lead',
    });

    setTitle('');
    setLocation('');
    setOpenings('1');
    setHiringManager('');
    setFormError('');
    setIsModalOpen(false);
  };

  const getReqMetrics = (req: JobRequisition) => {
    const linked = state.candidates.filter((c) => c.requisitionId === req.id);
    const hired = linked.filter((c) => c.stage === PipelineStage.Hired).length;
    const active = linked.filter(
      (c) =>
        c.stage !== PipelineStage.Hired && c.stage !== PipelineStage.Rejected
    ).length;
    return { total: linked.length, hired, active };
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-[#DCE3EC] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-1 flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#556B82] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search requisitions by title, ID, or location..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8FAFC] border border-[#DCE3EC] rounded-md text-[#1D2D3E] placeholder:text-[#788FA6] focus:outline-none focus:border-[#0A6ED1] focus:bg-white"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label="Filter by department"
            className="px-3 py-2 text-xs bg-[#F8FAFC] border border-[#DCE3EC] rounded-md text-[#1D2D3E] focus:outline-none focus:border-[#0A6ED1]"
          >
            <option value="All">All Departments</option>
            {allDepartments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Create Job Requisition</span>
        </button>
      </div>

      {/* Requisitions Cards Grid */}
      {filteredRequisitions.length === 0 ? (
        <div className="bg-white border border-[#DCE3EC] rounded-lg p-10 text-center">
          <Briefcase className="w-8 h-8 text-[#94A3B8] mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-[#1D2D3E]">
            No matching job requisitions
          </h3>
          <p className="text-xs text-[#556B82] mt-1">
            Adjust your search filter or create a new job requisition.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredRequisitions.map((req) => {
            const metrics = getReqMetrics(req);
            const isFilled = metrics.hired >= req.openings;
            return (
              <article
                key={req.id}
                className="bg-white border border-[#DCE3EC] rounded-lg p-5 flex flex-col justify-between gap-4 hover:border-[#B8C7D9] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#556B82]">
                    <span className="font-mono font-medium text-[#0A6ED1] tabular-nums">
                      {req.code}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        isFilled ? 'text-[#15803D]' : 'text-[#0A6ED1]'
                      }`}
                    >
                      {isFilled && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{isFilled ? 'Filled' : 'Open'}</span>
                    </span>
                  </div>

                  <h3 className="mt-2 text-base font-semibold text-[#1D2D3E] leading-snug">
                    {req.title}
                  </h3>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#556B82]">
                    <span>{req.department}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span>{req.location}</span>
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#EDF1F5] grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <div className="text-[#556B82]">Openings</div>
                      <div className="mt-0.5 font-mono font-semibold text-[#1D2D3E] tabular-nums">
                        {metrics.hired} / {req.openings} filled
                      </div>
                    </div>
                    <div>
                      <div className="text-[#556B82]">Active</div>
                      <div className="mt-0.5 font-mono font-semibold text-[#1D2D3E] tabular-nums">
                        {metrics.active} in funnel
                      </div>
                    </div>
                    <div>
                      <div className="text-[#556B82]">Manager</div>
                      <div className="mt-0.5 font-medium text-[#1D2D3E] truncate">
                        {req.hiringManager}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EDF1F5] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenPipelineForReq(req.id)}
                    className="px-3 py-1.5 text-xs font-medium text-[#0A6ED1] bg-[#EBF5FF] hover:bg-[#DCEEFF] rounded transition-colors whitespace-nowrap"
                  >
                    View Pipeline ({metrics.total})
                  </button>
                  <button
                    type="button"
                    onClick={() => onRegisterCandidateForReq(req.id)}
                    className="px-3 py-1.5 text-xs font-medium text-[#1D2D3E] border border-[#DCE3EC] hover:bg-[#F5F7FA] rounded transition-colors whitespace-nowrap inline-flex items-center gap-1"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-[#556B82]" />
                    <span>Add Candidate</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Job Requisition Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-req-title"
        >
          <div className="bg-white border border-[#DCE3EC] rounded-lg w-full max-w-lg shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EDF1F5]">
              <div>
                <h2
                  id="create-req-title"
                  className="text-base font-semibold text-[#1D2D3E]"
                >
                  Create Job Requisition
                </h2>
                <p className="text-xs text-[#556B82] mt-0.5">
                  Open a new approved headcount requisition in Recruiting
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
                  Job Title <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Principal Security Architect"
                  className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md focus:outline-none focus:border-[#0A6ED1]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                    Department <span className="text-[#DC2626]">*</span>
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md bg-white focus:outline-none focus:border-[#0A6ED1]"
                  >
                    {allDepartments.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                    Number of Openings <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={openings}
                    onChange={(e) => setOpenings(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#DCE3EC] rounded-md focus:outline-none focus:border-[#0A6ED1]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                    Location <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Austin, USA"
                    className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md focus:outline-none focus:border-[#0A6ED1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                    Hiring Manager
                  </label>
                  <input
                    type="text"
                    value={hiringManager}
                    onChange={(e) => setHiringManager(e.target.value)}
                    placeholder="e.g., Elena Rostova"
                    className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md focus:outline-none focus:border-[#0A6ED1]"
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
                  Publish Requisition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
