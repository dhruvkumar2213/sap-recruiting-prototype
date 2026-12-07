import {
  CalendarClock,
  CheckCircle2,
  CircleDot,
  FileSignature,
  SearchCheck,
  XCircle,
} from 'lucide-react';
import { OfferStatus, PipelineStage } from '../types/recruiting';

interface StageIndicatorProps {
  stage: PipelineStage;
}

export function StageIndicator({ stage }: StageIndicatorProps) {
  switch (stage) {
    case PipelineStage.Applied:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#354A5F] whitespace-nowrap">
          <CircleDot className="w-3.5 h-3.5 text-[#0A6ED1] shrink-0" />
          <span>Applied</span>
        </span>
      );
    case PipelineStage.Screening:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] whitespace-nowrap">
          <SearchCheck className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
          <span>Screening</span>
        </span>
      );
    case PipelineStage.Interview:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309] whitespace-nowrap">
          <CalendarClock className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
          <span>Interview</span>
        </span>
      );
    case PipelineStage.Offer:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0369A1] whitespace-nowrap">
          <FileSignature className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
          <span>Offer</span>
        </span>
      );
    case PipelineStage.Hired:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
          <span>Hired</span>
        </span>
      );
    case PipelineStage.Rejected:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
          <span>Rejected</span>
        </span>
      );
  }
}

export function OfferStatusIndicator({ status }: { status: OfferStatus }) {
  switch (status) {
    case OfferStatus.Draft:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] whitespace-nowrap">
          <FileSignature className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
          <span>Draft</span>
        </span>
      );
    case OfferStatus.Extended:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0A6ED1] whitespace-nowrap">
          <CalendarClock className="w-3.5 h-3.5 text-[#0A6ED1] shrink-0" />
          <span>Extended</span>
        </span>
      );
    case OfferStatus.Accepted:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
          <span>Accepted</span>
        </span>
      );
    case OfferStatus.Declined:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
          <span>Declined</span>
        </span>
      );
  }
}
