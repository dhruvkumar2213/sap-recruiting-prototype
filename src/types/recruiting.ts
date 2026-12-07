export enum PipelineStage {
  Applied = 'Applied',
  Screening = 'Screening',
  Interview = 'Interview',
  Offer = 'Offer',
  Hired = 'Hired',
  Rejected = 'Rejected',
}

export const PIPELINE_STAGE_ORDER: PipelineStage[] = [
  PipelineStage.Applied,
  PipelineStage.Screening,
  PipelineStage.Interview,
  PipelineStage.Offer,
  PipelineStage.Hired,
  PipelineStage.Rejected,
];

export const ACTIVE_PROGRESSION_STAGES: PipelineStage[] = [
  PipelineStage.Applied,
  PipelineStage.Screening,
  PipelineStage.Interview,
  PipelineStage.Offer,
  PipelineStage.Hired,
];

export enum OfferStatus {
  Draft = 'Draft',
  Extended = 'Extended',
  Accepted = 'Accepted',
  Declined = 'Declined',
}

export enum InterviewStatus {
  Scheduled = 'Scheduled',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
}

export enum ActiveView {
  Overview = 'overview',
  Requisitions = 'requisitions',
  Candidates = 'candidates',
  Pipeline = 'pipeline',
  Interviews = 'interviews',
  Offers = 'offers',
}

export interface JobRequisition {
  id: string;
  code: string;
  title: string;
  department: string;
  location: string;
  openings: number;
  hiringManager: string;
  createdAt: string;
  status: 'Open' | 'Filled';
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  skills: string[];
  experienceYears: number;
  requisitionId: string;
  stage: PipelineStage;
  appliedAt: string;
  source: string;
}

export interface Interview {
  id: string;
  candidateId: string;
  requisitionId: string;
  date: string;
  time: string;
  interviewer: string;
  round: string;
  status: InterviewStatus;
}

export interface Offer {
  id: string;
  candidateId: string;
  requisitionId: string;
  salary: number;
  currency: string;
  joiningDate: string;
  status: OfferStatus;
  generatedAt: string;
}

export interface RecruitingActivity {
  id: string;
  timestamp: string;
  message: string;
  category: 'requisition' | 'candidate' | 'stage' | 'interview' | 'offer';
}

export interface RecruitingState {
  requisitions: JobRequisition[];
  candidates: Candidate[];
  interviews: Interview[];
  offers: Offer[];
  activities: RecruitingActivity[];
}
