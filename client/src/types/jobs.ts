// Job related types
export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: "full-time" | "part-time" | "contract" | "internship";
  salaryRange: string;
  description: string;
  requirements: string[];
  postedDate: string;
  closingDate: string;
  status: "active" | "closed" | "draft";
  applicationsCount: number;
}

export interface JobFormData {
  title: string;
  department: string;
  location: string;
  type: "full-time" | "part-time" | "contract" | "internship";
  salaryMin: string;
  salaryMax: string;
  description: string;
  requirements: string[];
  closingDate: string;
  status: "active" | "draft";
}

// Applicant related types
export interface Applicant {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  appliedDate: string;
  status: "pending" | "reviewed" | "shortlisted" | "rejected" | "hired";
  resumeUrl?: string;
  coverLetter?: string;
  experience: string;
  rating?: number;
}

// API related types
export interface JobListResponse {
  jobs: Job[];
  total: number;
  page: number;
  limit: number;
}

export interface ApplicationListResponse {
  applications: Applicant[];
  total: number;
  page: number;
  limit: number;
}

export interface JobFilters {
  search?: string;
  status?: string;
  type?: string;
  department?: string;
}

export interface ApplicationFilters {
  search?: string;
  status?: string;
  appliedDateFrom?: string;
  appliedDateTo?: string;
}
