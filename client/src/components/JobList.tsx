import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Users,
  MapPin,
  DollarSign,
  Calendar,
  Briefcase,
} from "lucide-react";
import { Job } from "../types/jobs";

interface JobListProps {
  onCreateJob: () => void;
  onViewJob: (job: Job) => void;
  onEditJob: (job: Job) => void;
  onDeleteJob: (jobId: string) => void;
  onViewApplications: (job: Job) => void;
}

export function JobList({
  onCreateJob,
  onViewJob,
  onEditJob,
  onDeleteJob,
  onViewApplications,
}: JobListProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");

  // Mock data - replace with actual API call
  useEffect(() => {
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
      {
        id: "3",
        title: "Backend Developer Intern",
        department: "Engineering",
        location: "San Francisco, CA",
        type: "internship",
        salaryRange: "$20/hour",
        description: "Summer internship program for backend development...",
        requirements: ["Node.js", "Database knowledge", "Student status"],
        postedDate: "2024-01-05",
        closingDate: "2024-01-25",
        status: "closed",
        applicationsCount: 42,
      },
    ];
    setJobs(mockJobs);
  }, []);

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || job.status === filterStatus;
    const matchesType = filterType === "all" || job.type === filterType;

    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      active: "bg-green-900 text-green-300 border-green-700",
      closed: "bg-red-900 text-red-300 border-red-700",
      draft: "bg-yellow-900 text-yellow-300 border-yellow-700",
    };

    return (
      statusClasses[status as keyof typeof statusClasses] || statusClasses.draft
    );
  };

  const getTypeBadge = (type: string) => {
    const typeClasses = {
      "full-time": "bg-blue-900 text-blue-300 border-blue-700",
      "part-time": "bg-purple-900 text-purple-300 border-purple-700",
      contract: "bg-orange-900 text-orange-300 border-orange-700",
      internship: "bg-pink-900 text-pink-300 border-pink-700",
    };

    return (
      typeClasses[type as keyof typeof typeClasses] || typeClasses["full-time"]
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Job Management</h1>
          <p className="text-zinc-400">
            Manage your job postings and applications
          </p>
        </div>
        <button
          onClick={onCreateJob}
          className="inline-flex items-center px-4 py-2 border border-blue-500 rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-zinc-950 transition-all"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Job
        </button>
      </div>

      {/* Filters */}
      <div className="bg-zinc-950 rounded-lg border border-zinc-800 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-zinc-500"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full px-4 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
            <option value="draft">Draft</option>
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full px-4 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          >
            <option value="all">All Types</option>
            <option value="full-time">Full Time</option>
            <option value="part-time">Part Time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
          </select>
        </div>
      </div>

      {/* Job Cards */}
      <div className="grid gap-6">
        {filteredJobs.map((job) => (
          <div
            key={job.id}
            className="bg-zinc-950 rounded-lg border border-zinc-800 p-6 hover:border-zinc-700 transition-all"
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">
                      {job.title}
                    </h3>
                    <p className="text-zinc-400">{job.department}</p>
                  </div>
                  <div className="flex gap-2">
                    <span
                      className={`px-2 py-1 text-xs font-medium border rounded-md ${getStatusBadge(job.status)}`}
                    >
                      {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                    </span>
                    <span
                      className={`px-2 py-1 text-xs font-medium border rounded-md ${getTypeBadge(job.type)}`}
                    >
                      {job.type
                        .replace("-", " ")
                        .replace(/\b\w/g, (l) => l.toUpperCase())}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-zinc-400">
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-2" />
                    {job.location}
                  </div>
                  <div className="flex items-center">
                    <DollarSign className="h-4 w-4 mr-2" />
                    {job.salaryRange}
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    Posted {new Date(job.postedDate).toLocaleDateString()}
                  </div>
                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-2" />
                    {job.applicationsCount} applications
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onViewApplications(job)}
                  className="inline-flex items-center px-3 py-2 border border-zinc-700 rounded-lg text-sm font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-700 focus:ring-offset-zinc-950 transition-all"
                >
                  <Users className="h-4 w-4 mr-2" />
                  Applications
                </button>
                <button
                  onClick={() => onViewJob(job)}
                  className="inline-flex items-center px-3 py-2 border border-zinc-700 rounded-lg text-sm font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-700 focus:ring-offset-zinc-950 transition-all"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onEditJob(job)}
                  className="inline-flex items-center px-3 py-2 border border-zinc-700 rounded-lg text-sm font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-700 focus:ring-offset-zinc-950 transition-all"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onDeleteJob(job.id)}
                  className="inline-flex items-center px-3 py-2 border border-red-700 rounded-lg text-sm font-medium text-red-300 bg-red-900/50 hover:bg-red-900 hover:text-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-700 focus:ring-offset-zinc-950 transition-all"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredJobs.length === 0 && (
        <div className="text-center py-12">
          <div className="bg-zinc-950 rounded-lg border border-zinc-800 p-8">
            <Briefcase className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">
              No jobs found
            </h3>
            <p className="text-zinc-400 mb-4">
              {searchTerm || filterStatus !== "all" || filterType !== "all"
                ? "Try adjusting your filters"
                : "Get started by creating your first job posting"}
            </p>
            {!searchTerm && filterStatus === "all" && filterType === "all" && (
              <button
                onClick={onCreateJob}
                className="inline-flex items-center px-4 py-2 border border-blue-500 rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-zinc-950 transition-all"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Job
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
