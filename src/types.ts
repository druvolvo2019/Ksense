// API Types
export interface Patient {
  patient_id: string;
  name: string;
  age: number | string | null;
  blood_pressure: string | null;
  temperature: number | string | null;
}

export interface PaginationInfo {
  hasNext: boolean;
  page?: number;
  total?: number;
}

export interface ApiResponse<T> {
  data: T;
  pagination?: PaginationInfo;
}

export interface ProgressInfo {
  message: string;
  page?: number;
}

// Risk Scoring Types
export interface RiskAssessment {
  score: number;
  reason: string;
  category: string;
}

export interface ProcessedPatient {
  patientId: string;
  name: string;
  totalScore: number;
  bpRisk: RiskAssessment;
  tempRisk: RiskAssessment;
  ageRisk: RiskAssessment;
  hasDataQualityIssues: boolean;
  hasFever: boolean;
  isHighRisk: boolean;
}

export interface AssessmentResults {
  high_risk_patients: string[];
  fever_patients: string[];
  data_quality_issues: string[];
}

export interface ProcessedData {
  processedPatients: ProcessedPatient[];
  results: AssessmentResults;
}

// Submission Types
export interface SubmissionResult {
  success: boolean;
  data?: any;
  error?: string;
}

// Filter Types
export type FilterType = "all" | "high-risk" | "fever" | "data-issues";
