import { useState } from "react";
import { JobList } from "./JobList";
import { JobForm } from "./JobForm";
import { JobApplications } from "./JobApplications";
import { DebugRoute } from "./DebugRoute";
import { Job, JobFormData } from "../types/jobs";

type View = "list" | "create" | "edit" | "applications";

export function Jobs() {
  const [currentView, setCurrentView] = useState<View>("list");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  const handleCreateJob = () => {
    setSelectedJob(null);
    setCurrentView("create");
  };

  const handleEditJob = (job: Job) => {
    setSelectedJob(job);
    setCurrentView("edit");
  };

  const handleViewApplications = (job: Job) => {
    setSelectedJob(job);
    setCurrentView("applications");
  };

  const handleViewJob = (job: Job) => {
    // For now, this will edit the job. You can implement a separate view mode later
    handleEditJob(job);
  };

  const handleDeleteJob = async (jobId: string) => {
    if (
      window.confirm(
        "Are you sure you want to delete this job? This action cannot be undone."
      )
    ) {
      try {
        // Here you would call your API to delete the job
        console.log("Deleting job:", jobId);
        // After successful deletion, you might want to refresh the job list
        // For now, we'll just show an alert
        alert("Job deleted successfully!");
      } catch (error) {
        console.error("Error deleting job:", error);
        alert("Failed to delete job. Please try again.");
      }
    }
  };

  const handleSaveJob = async (jobData: JobFormData) => {
    try {
      // Here you would call your API to create or update the job
      const salaryRange = `$${parseInt(jobData.salaryMin).toLocaleString()} - $${parseInt(jobData.salaryMax).toLocaleString()}`;

      const jobPayload = {
        ...jobData,
        salaryRange,
        postedDate: new Date().toISOString().split("T")[0],
        applicationsCount: 0,
      };

      if (selectedJob) {
        // Update existing job
        console.log("Updating job:", selectedJob.id, jobPayload);
        alert("Job updated successfully!");
      } else {
        // Create new job
        console.log("Creating new job:", jobPayload);
        alert("Job created successfully!");
      }

      setCurrentView("list");
      setSelectedJob(null);
    } catch (error) {
      console.error("Error saving job:", error);
      alert("Failed to save job. Please try again.");
    }
  };

  const handleCloseModal = () => {
    setCurrentView("list");
    setSelectedJob(null);
  };

  return (
    <div>
      <DebugRoute />
      {currentView === "list" && (
        <JobList
          onCreateJob={handleCreateJob}
          onViewJob={handleViewJob}
          onEditJob={handleEditJob}
          onDeleteJob={handleDeleteJob}
          onViewApplications={handleViewApplications}
        />
      )}

      {(currentView === "create" || currentView === "edit") && (
        <JobForm
          job={selectedJob || undefined}
          onClose={handleCloseModal}
          onSave={handleSaveJob}
        />
      )}

      {currentView === "applications" && selectedJob && (
        <JobApplications job={selectedJob} onClose={handleCloseModal} />
      )}
    </div>
  );
}
