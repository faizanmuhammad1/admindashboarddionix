import {
  Job,
  JobFormData,
  Applicant,
  JobListResponse,
  ApplicationListResponse,
  JobFilters,
  ApplicationFilters,
} from "../types/jobs";

// Mock API service for job management
// Replace these with actual API calls to your backend

const API_BASE_URL = "/api"; // Update this to your actual API base URL

class JobService {
  // Job CRUD operations
  async getJobs(filters?: JobFilters): Promise<JobListResponse> {
    // Mock implementation - replace with actual API call
    const mockJobs: Job[] = [
      {
        id: "1",
        title: "Senior Frontend Developer",
        department: "Engineering",
        location: "Remote",
        type: "full-time",
        salaryRange: "$80,000 - $120,000",
        description:
          "We are looking for a skilled Senior Frontend Developer to join our team...",
        requirements: ["React", "TypeScript", "5+ years experience"],
        postedDate: "2024-01-15",
        closingDate: "2024-02-15",
        status: "active",
        applicationsCount: 25,
      },
      {
        id: "2",
        title: "UX/UI Designer",
        department: "Design",
        location: "New York, NY",
        type: "full-time",
        salaryRange: "$70,000 - $90,000",
        description:
          "Join our design team to create amazing user experiences...",
        requirements: ["Figma", "User Research", "3+ years experience"],
        postedDate: "2024-01-10",
        closingDate: "2024-02-10",
        status: "active",
        applicationsCount: 18,
      },
    ];

    return {
      jobs: mockJobs,
      total: mockJobs.length,
      page: 1,
      limit: 10,
    };
  }

  async getJob(id: string): Promise<Job> {
    // Mock implementation
    const jobs = await this.getJobs();
    const job = jobs.jobs.find((j) => j.id === id);
    if (!job) {
      throw new Error("Job not found");
    }
    return job;
  }

  async createJob(jobData: JobFormData): Promise<Job> {
    // Mock implementation - replace with actual API call
    const newJob: Job = {
      id: Date.now().toString(),
      ...jobData,
      salaryRange: `$${parseInt(jobData.salaryMin).toLocaleString()} - $${parseInt(jobData.salaryMax).toLocaleString()}`,
      postedDate: new Date().toISOString().split("T")[0],
      applicationsCount: 0,
    };

    console.log("Creating job:", newJob);
    return newJob;
  }

  async updateJob(id: string, jobData: JobFormData): Promise<Job> {
    // Mock implementation - replace with actual API call
    const existingJob = await this.getJob(id);
    const updatedJob: Job = {
      ...existingJob,
      ...jobData,
      salaryRange: `$${parseInt(jobData.salaryMin).toLocaleString()} - $${parseInt(jobData.salaryMax).toLocaleString()}`,
    };

    console.log("Updating job:", updatedJob);
    return updatedJob;
  }

  async deleteJob(id: string): Promise<void> {
    // Mock implementation - replace with actual API call
    console.log("Deleting job:", id);
  }

  // Application operations
  async getJobApplications(
    jobId: string,
    filters?: ApplicationFilters
  ): Promise<ApplicationListResponse> {
    // Mock implementation - replace with actual API call
    const mockApplications: Applicant[] = [
      {
        id: "1",
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@email.com",
        phone: "+1 (555) 123-4567",
        location: "New York, NY",
        appliedDate: "2024-01-20",
        status: "pending",
        experience: "5 years",
        rating: 4,
        coverLetter: "I am excited to apply for this position...",
      },
      {
        id: "2",
        firstName: "Jane",
        lastName: "Smith",
        email: "jane.smith@email.com",
        phone: "+1 (555) 987-6543",
        location: "San Francisco, CA",
        appliedDate: "2024-01-18",
        status: "shortlisted",
        experience: "7 years",
        rating: 5,
        coverLetter: "With my extensive background in...",
      },
    ];

    return {
      applications: mockApplications,
      total: mockApplications.length,
      page: 1,
      limit: 10,
    };
  }

  async updateApplicationStatus(
    applicationId: string,
    status: string
  ): Promise<Applicant> {
    // Mock implementation - replace with actual API call
    console.log("Updating application status:", applicationId, status);

    // Return mock updated applicant
    return {
      id: applicationId,
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@email.com",
      phone: "+1 (555) 123-4567",
      location: "New York, NY",
      appliedDate: "2024-01-20",
      status: status as
        | "pending"
        | "reviewed"
        | "shortlisted"
        | "rejected"
        | "hired",
      experience: "5 years",
      rating: 4,
    };
  }

  // Statistics
  async getJobStats(): Promise<{
    totalJobs: number;
    activeJobs: number;
    totalApplications: number;
    pendingApplications: number;
  }> {
    // Mock implementation - replace with actual API call
    return {
      totalJobs: 15,
      activeJobs: 12,
      totalApplications: 156,
      pendingApplications: 42,
    };
  }
}

export const jobService = new JobService();
