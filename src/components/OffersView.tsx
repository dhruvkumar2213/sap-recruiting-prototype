import React, { useEffect, useMemo, useState } from 'react';
import { FilePlus2, FileText, X } from 'lucide-react';
import { Offer, OfferStatus, RecruitingState } from '../types/recruiting';
import { formatCurrencyUSD, getInitials } from '../utils/storage';
import { OfferStatusIndicator } from './StageIndicator';

interface OffersViewProps {
  state: RecruitingState;
  preselectedCandidateId?: string | null;
  openOfferSignal?: number;
  onGenerateOffer: (input: {
    candidateId: string;
    salary: number;
    joiningDate: string;
    status: OfferStatus;
  }) => void;
  onUpdateOfferStatus: (offerId: string, status: OfferStatus) => void;
  onInspectCandidate: (candidateId: string) => void;
}

export function OffersView({
  state,
  preselectedCandidateId,
  openOfferSignal,
  onGenerateOffer,
  onUpdateOfferStatus,
  onInspectCandidate,
}: OffersViewProps) {
  const [statusFilter, setStatusFilter] = useState<OfferStatus | 'All'>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewOffer, setPreviewOffer] = useState<Offer | null>(null);

  const [candidateId, setCandidateId] = useState(
    preselectedCandidateId || state.candidates[0]?.id || ''
  );
  const [salary, setSalary] = useState('145000');
  const [joiningDate, setJoiningDate] = useState('2027-02-01');
  const [status, setStatus] = useState<OfferStatus>(OfferStatus.Extended);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (openOfferSignal && openOfferSignal > 0) {
      setCandidateId(preselectedCandidateId || state.candidates[0]?.id || '');
      setIsModalOpen(true);
    }
  }, [openOfferSignal, preselectedCandidateId, state.candidates]);

  const candLookup = useMemo(
    () => new Map(state.candidates.map((c) => [c.id, c])),
    [state.candidates]
  );
  const reqLookup = useMemo(
    () => new Map(state.requisitions.map((r) => [r.id, r])),
    [state.requisitions]
  );

  const filteredOffers = useMemo(() => {
    return [...state.offers]
      .filter((o) => statusFilter === 'All' || o.status === statusFilter)
      .sort((a, b) => b.generatedAt.localeCompare(a.generatedAt));
  }, [state.offers, statusFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSalary = parseFloat(salary);
    if (!candidateId || !joiningDate) {
      setFormError('Candidate and joining date are required.');
      return;
    }
    if (Number.isNaN(parsedSalary) || parsedSalary <= 0) {
      setFormError('Annual salary must be a positive number.');
      return;
    }

    onGenerateOffer({
      candidateId,
      salary: parsedSalary,
      joiningDate,
      status,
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
            All ({state.offers.length})
          </button>
          {Object.values(OfferStatus).map((st) => {
            const count = state.offers.filter((o) => o.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  statusFilter === st
                    ? 'bg-white text-[#0A6ED1] shadow-xs'
                    : 'text-[#556B82] hover:text-[#1D2D3E]'
                }`}
              >
                {st} ({count})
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
          <FilePlus2 className="w-4 h-4" />
          <span>Generate Offer</span>
        </button>
      </div>

      {/* Offers Table */}
      <div className="bg-white border border-[#DCE3EC] rounded-lg overflow-hidden">
        {filteredOffers.length === 0 ? (
          <div className="p-10 text-center">
            <FileText className="w-8 h-8 text-[#94A3B8] mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-[#1D2D3E]">
              No offers recorded
            </h3>
            <p className="text-xs text-[#556B82] mt-1">
              Generate an employment offer for a candidate in the pipeline.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCE3EC] bg-[#F8FAFC] text-[11px] font-semibold text-[#556B82] uppercase tracking-wider">
                  <th className="py-3 px-4">Candidate</th>
                  <th className="py-3 px-4">Requisition</th>
                  <th className="py-3 px-4 text-right">Annual Salary</th>
                  <th className="py-3 px-4">Joining Date</th>
                  <th className="py-3 px-4">Offer Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F5] text-sm">
                {filteredOffers.map((offer) => {
                  const cand = candLookup.get(offer.candidateId);
                  const req = reqLookup.get(offer.requisitionId);
                  return (
                    <tr
                      key={offer.id}
                      className="hover:bg-[#F5F7FA] transition-colors"
                    >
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
                                Pipeline: {cand.stage}
                              </div>
                            </div>
                          </button>
                        ) : (
                          <span className="text-xs text-[#556B82]">—</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <div className="text-xs font-medium text-[#1D2D3E]">
                          {req?.title ?? '—'}
                        </div>
                        <div className="font-mono text-[11px] text-[#556B82] tabular-nums">
                          {req?.code ?? '—'} · {req?.department ?? '—'}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-[#1D2D3E] tabular-nums whitespace-nowrap">
                        {formatCurrencyUSD(offer.salary)}
                      </td>

                      <td className="py-3 px-4 font-mono text-xs text-[#475569] tabular-nums whitespace-nowrap">
                        {offer.joiningDate}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <OfferStatusIndicator status={offer.status} />
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewOffer(offer)}
                            className="px-2.5 py-1 text-xs font-medium text-[#354A5F] border border-[#DCE3EC] hover:bg-[#F5F7FA] rounded transition-colors"
                          >
                            Letter
                          </button>
                          {offer.status === OfferStatus.Draft && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateOfferStatus(
                                  offer.id,
                                  OfferStatus.Extended
                                )
                              }
                              className="px-2.5 py-1 text-xs font-medium text-[#0A6ED1] bg-[#EBF5FF] hover:bg-[#DCEEFF] rounded transition-colors"
                            >
                              Extend
                            </button>
                          )}
                          {(offer.status === OfferStatus.Draft ||
                            offer.status === OfferStatus.Extended) && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateOfferStatus(
                                    offer.id,
                                    OfferStatus.Accepted
                                  )
                                }
                                className="px-2.5 py-1 text-xs font-semibold text-[#15803D] bg-[#F0FDF4] hover:bg-[#DCFCE7] rounded transition-colors"
                              >
                                Accept &amp; Hire
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateOfferStatus(
                                    offer.id,
                                    OfferStatus.Declined
                                  )
                                }
                                className="px-2.5 py-1 text-xs font-medium text-[#556B82] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded transition-colors"
                              >
                                Decline
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Generate Offer Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="generate-offer-title"
        >
          <div className="bg-white border border-[#DCE3EC] rounded-lg w-full max-w-lg shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EDF1F5]">
              <div>
                <h2
                  id="generate-offer-title"
                  className="text-base font-semibold text-[#1D2D3E]"
                >
                  Generate Employment Offer
                </h2>
                <p className="text-xs text-[#556B82] mt-0.5">
                  Accepted offers automatically move the candidate to Hired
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
                    Annual Base Salary (USD){' '}
                    <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="number"
                    min={1000}
                    step={500}
                    required
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#DCE3EC] rounded-md focus:outline-none focus:border-[#0A6ED1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                    Joining Date <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-[#DCE3EC] rounded-md focus:outline-none focus:border-[#0A6ED1]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1D2D3E] mb-1.5">
                  Offer Status <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as OfferStatus)}
                  className="w-full px-3 py-2 text-sm border border-[#DCE3EC] rounded-md bg-white focus:outline-none focus:border-[#0A6ED1]"
                >
                  {Object.values(OfferStatus).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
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
                  Save Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Offer Letter Preview Modal */}
      {previewOffer && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="offer-preview-title"
        >
          <div className="bg-white border border-[#DCE3EC] rounded-lg w-full max-w-xl shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EDF1F5]">
              <h2
                id="offer-preview-title"
                className="text-base font-semibold text-[#1D2D3E]"
              >
                Formal Offer Summary
              </h2>
              <button
                type="button"
                onClick={() => setPreviewOffer(null)}
                aria-label="Close offer letter preview"
                className="p-1.5 text-[#556B82] hover:text-[#1D2D3E] rounded hover:bg-[#F5F7FA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {(() => {
              const cand = candLookup.get(previewOffer.candidateId);
              const req = reqLookup.get(previewOffer.requisitionId);
              return (
                <div className="p-6 space-y-4 text-sm text-[#1D2D3E]">
                  <div className="pb-4 border-b border-[#EDF1F5] flex items-start justify-between">
                    <div>
                      <div className="text-xs font-semibold text-[#0A6ED1] uppercase tracking-wider">
                        Employment Offer Letter (Simulated)
                      </div>
                      <div className="text-lg font-display font-bold mt-1">
                        {cand?.name ?? 'Candidate'}
                      </div>
                      <div className="text-xs text-[#556B82]">
                        {cand?.email}
                      </div>
                    </div>
                    <OfferStatusIndicator status={previewOffer.status} />
                  </div>

                  <p className="text-xs leading-relaxed text-[#354A5F]">
                    We are pleased to offer you the position of{' '}
                    <strong className="text-[#1D2D3E]">
                      {req?.title ?? 'Role'}
                    </strong>{' '}
                    ({req?.code}) in the{' '}
                    <strong className="text-[#1D2D3E]">
                      {req?.department}
                    </strong>{' '}
                    department, based in {req?.location}.
                  </p>

                  <div className="grid grid-cols-3 gap-4 p-4 bg-[#F8FAFC] border border-[#EDF1F5] rounded-md text-xs">
                    <div>
                      <div className="text-[#556B82]">Annual Base Salary</div>
                      <div className="mt-1 font-mono font-semibold text-[#1D2D3E] tabular-nums">
                        {formatCurrencyUSD(previewOffer.salary)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#556B82]">Joining Date</div>
                      <div className="mt-1 font-mono font-semibold text-[#1D2D3E] tabular-nums">
                        {previewOffer.joiningDate}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#556B82]">Hiring Manager</div>
                      <div className="mt-1 font-medium text-[#1D2D3E]">
                        {req?.hiringManager ?? '—'}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewOffer(null)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md"
                    >
                      Close Preview
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
