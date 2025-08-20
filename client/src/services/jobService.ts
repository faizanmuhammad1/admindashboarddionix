import {
  Job,
  JobFormData,
  Applicant,
  JobListResponse,
  ApplicationListResponse,
  JobFilters,
  ApplicationFilters,
} from "../types/jobs";

// Job API service for job management
const API_BASE_URL = "http://localhost:3000/api"; // Backend API base URL

// Helper function to get auth token
const getAuthToken = () => {
  return localStorage.getItem("accessToken");
};

// Helper function for authenticated requests
const authenticatedRequest = async (url: string, options: RequestInit = {}) => {
  const token = getAuthToken();

  return fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });
};

class JobService {
  // Job CRUD operations
  async getJobs(
    filters?: JobFilters,
    page = 1,
    limit = 10
  ): Promise<JobListResponse> {
    try {
      const queryParams = new URLSearchParams();

      if (filters?.search) {
        queryParams.append("search", filters.search);
      }
      if (filters?.department) {
        queryParams.append("department", filters.department);
      }
      if (filters?.type) {
        queryParams.append("type", filters.type);
      }
      if (filters?.status) {
        queryParams.append("status", filters.status);
      }

      queryParams.append("page", page.toString());
      queryParams.append("limit", limit.toString());

      const url = `${API_BASE_URL}/jobs?${queryParams.toString()}`;
      const response = await authenticatedRequest(url);

      if (!response.ok) {
        throw new Error("Failed to fetch jobs");
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching jobs:", error);
      throw error;
    }
  }

  async getJob(id: string): Promise<Job> {
    try {
      const response = await authenticatedRequest(`${API_BASE_URL}/jobs/${id}`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Job not found");
        }
        throw new Error("Failed to fetch job");
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching job:", error);
      throw error;
    }
  }

  async createJob(jobData: JobFormData): Promise<Job> {
    try {
      const response = await authenticatedRequest(`${API_BASE_URL}/jobs`, {
        method: "POST",
        body: JSON.stringify(jobData),
      });

      if (!response.ok) {
        throw new Error("Failed to create job");
      }

      return await response.json();
    } catch (error) {
      console.error("Error creating job:", error);
      throw error;
    }
  }

  async updateJob(id: string, jobData: JobFormData): Promise<Job> {
    try {
      const response = await authenticatedRequest(
        `${API_BASE_URL}/jobs/${id}`,
        {
          method: "PUT",
          body: JSON.stringify(jobData),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update job");
      }

      return await response.json();
    } catch (error) {
      console.error("Error updating job:", error);
      throw error;
    }
  }

  async deleteJob(id: string): Promise<void> {
    try {
      const response = await authenticatedRequest(
        `${API_BASE_URL}/jobs/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete job");
      }
    } catch (error) {
      console.error("Error deleting job:", error);
      throw error;
    }
  }

  // Application operations
  async getJobApplications(
    jobId: string,
    filters?: ApplicationFilters,
    page = 1,
    limit = 10
  ): Promise<ApplicationListResponse> {
    try {
      const queryParams = new URLSearchParams();

      if (filters?.search) {
        queryParams.append("search", filters.search);
      }
      if (filters?.status) {
        queryParams.append("status", filters.status);
      }
      if (filters?.appliedDateFrom) {
        queryParams.append("appliedDateFrom", filters.appliedDateFrom);
      }
      if (filters?.appliedDateTo) {
        queryParams.append("appliedDateTo", filters.appliedDateTo);
      }

      queryParams.append("page", page.toString());
      queryParams.append("limit", limit.toString());

      const url = `${API_BASE_URL}/jobs/${jobId}/applications?${queryParams.toString()}`;
      const response = await authenticatedRequest(url);

      if (!response.ok) {
        throw new Error("Failed to fetch job applications");
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching job applications:", error);
      throw error;
    }
  }

  async updateApplicationStatus(
    applicationId: string,
    status: string
  ): Promise<Applicant> {
    try {
      const response = await authenticatedRequest(
        `${API_BASE_URL}/applications/${applicationId}`,
        {
          method: "PUT",
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update application status");
      }

      return await response.json();
    } catch (error) {
      console.error("Error updating application status:", error);
      throw error;
    }
  }

  // Statistics
  async getJobStats(): Promise<{
    totalJobs: number;
    activeJobs: number;
    totalApplications: number;
    pendingApplications: number;
  }> {
    try {
      const response = await authenticatedRequest(`${API_BASE_URL}/jobs/stats`);

      if (!response.ok) {
        throw new Error("Failed to fetch job statistics");
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching job statistics:", error);
      throw error;
    }
  }
}

export const jobService = new JobService();
