import { useState, useEffect } from "react";
import {
  X,
  Download,
  Eye,
  Filter,
  Search,
  Calendar,
  MapPin,
  Mail,
  Phone,
  Star,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import { Job, Applicant } from "../types/jobs";

interface JobApplicationsProps {
  job: Job;
  onClose: () => void;
}

export function JobApplications({ job, onClose }: JobApplicationsProps) {
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(
    null
  );

  // Mock data - replace with actual API call
  useEffect(() => {
    const mockApplicants: Applicant[] = [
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
      {
        id: "3",
        firstName: "Mike",
        lastName: "Johnson",
        email: "mike.johnson@email.com",
        phone: "+1 (555) 456-7890",
        location: "Remote",
        appliedDate: "2024-01-16",
        status: "reviewed",
        experience: "3 years",
        rating: 3,
      },
    ];
    setApplicants(mockApplicants);
  }, [job.id]);

  const filteredApplicants = applicants.filter((applicant) => {
    const matchesSearch =
      applicant.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      applicant.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      applicant.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === "all" || applicant.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      pending: "bg-yellow-900 text-yellow-300 border-yellow-700",
      reviewed: "bg-blue-900 text-blue-300 border-blue-700",
      shortlisted: "bg-green-900 text-green-300 border-green-700",
      rejected: "bg-red-900 text-red-300 border-red-700",
      hired: "bg-purple-900 text-purple-300 border-purple-700",
    };

    return (
      statusClasses[status as keyof typeof statusClasses] ||
      statusClasses.pending
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "reviewed":
        return <Eye className="h-4 w-4" />;
      case "shortlisted":
        return <Star className="h-4 w-4" />;
      case "rejected":
        return <XCircle className="h-4 w-4" />;
      case "hired":
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const updateApplicantStatus = (applicantId: string, newStatus: string) => {
    setApplicants((prev) =>
      prev.map((applicant) =>
        applicant.id === applicantId
          ? {
              ...applicant,
              status: newStatus as
                | "pending"
                | "reviewed"
                | "shortlisted"
                | "rejected"
                | "hired",
            }
          : applicant
      )
    );
  };

  const renderStars = (rating?: number) => {
    if (!rating) return null;

    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? "text-yellow-400 fill-current" : "text-zinc-600"
            }`}
          />
        ))}
        <span className="ml-1 text-sm text-zinc-400">({rating}/5)</span>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          onClick={onClose}
        />

        <div className="relative bg-zinc-950 rounded-lg border border-zinc-800 shadow-xl w-full max-w-7xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-6 border-b border-zinc-800">
            <div>
              <h2 className="text-xl font-semibold text-white mb-1">
                Applications for {job.title}
              </h2>
              <p className="text-zinc-400">
                {filteredApplicants.length} of {applicants.length} applications
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-zinc-400 hover:text-white transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="p-6">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Search applicants..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-zinc-500"
                />
              </div>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="rejected">Rejected</option>
                <option value="hired">Hired</option>
              </select>
            </div>

            {/* Applicants List */}
            <div className="space-y-4">
              {filteredApplicants.map((applicant) => (
                <div
                  key={applicant.id}
                  className="bg-zinc-900 rounded-lg border border-zinc-800 p-6 hover:border-zinc-700 transition-all"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-white mb-1">
                            {applicant.firstName} {applicant.lastName}
                          </h3>
                          <div className="flex items-center gap-4 text-sm text-zinc-400">
                            <div className="flex items-center">
                              <Mail className="h-4 w-4 mr-1" />
                              {applicant.email}
                            </div>
                            <div className="flex items-center">
                              <Phone className="h-4 w-4 mr-1" />
                              {applicant.phone}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-1 text-xs font-medium border rounded-md flex items-center gap-1 ${getStatusBadge(applicant.status)}`}
                          >
                            {getStatusIcon(applicant.status)}
                            {applicant.status.charAt(0).toUpperCase() +
                              applicant.status.slice(1)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-zinc-400 mb-3">
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-2" />
                          {applicant.location}
                        </div>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2" />
                          Applied{" "}
                          {new Date(applicant.appliedDate).toLocaleDateString()}
                        </div>
                        <div>Experience: {applicant.experience}</div>
                      </div>

                      {applicant.rating && (
                        <div className="mb-4">
                          {renderStars(applicant.rating)}
                        </div>
                      )}

                      {applicant.coverLetter && (
                        <div className="mb-4">
                          <p className="text-sm text-zinc-300 line-clamp-2">
                            {applicant.coverLetter}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedApplicant(applicant)}
                          className="inline-flex items-center px-3 py-2 border border-zinc-700 rounded-lg text-sm font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-700 focus:ring-offset-zinc-950 transition-all"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </button>
                        {applicant.resumeUrl && (
                          <button
                            onClick={() =>
                              window.open(applicant.resumeUrl, "_blank")
                            }
                            className="inline-flex items-center px-3 py-2 border border-zinc-700 rounded-lg text-sm font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-700 focus:ring-offset-zinc-950 transition-all"
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Resume
                          </button>
                        )}
                      </div>

                      <select
                        value={applicant.status}
                        onChange={(e) =>
                          updateApplicantStatus(applicant.id, e.target.value)
                        }
                        className="px-3 py-2 border border-zinc-700 bg-zinc-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="rejected">Rejected</option>
                        <option value="hired">Hired</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredApplicants.length === 0 && (
              <div className="text-center py-12">
                <div className="bg-zinc-900 rounded-lg border border-zinc-800 p-8">
                  <div className="h-12 w-12 text-zinc-600 mx-auto mb-4">
                    {searchTerm || filterStatus !== "all" ? (
                      <Filter className="h-12 w-12" />
                    ) : (
                      <div className="h-12 w-12 rounded-full bg-zinc-800 flex items-center justify-center">
                        <Mail className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                  <h3 className="text-lg font-medium text-white mb-2">
                    {searchTerm || filterStatus !== "all"
                      ? "No applicants found"
                      : "No applications yet"}
                  </h3>
                  <p className="text-zinc-400">
                    {searchTerm || filterStatus !== "all"
                      ? "Try adjusting your filters"
                      : "Applications will appear here once candidates apply"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Applicant Detail Modal */}
      {selectedApplicant && (
        <div className="fixed inset-0 z-60 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setSelectedApplicant(null)}
            />

            <div className="relative bg-zinc-950 rounded-lg border border-zinc-800 shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-6 border-b border-zinc-800">
                <h3 className="text-xl font-semibold text-white">
                  {selectedApplicant.firstName} {selectedApplicant.lastName}
                </h3>
                <button
                  onClick={() => setSelectedApplicant(null)}
                  className="text-zinc-400 hover:text-white transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Email
                    </label>
                    <p className="text-white">{selectedApplicant.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Phone
                    </label>
                    <p className="text-white">{selectedApplicant.phone}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Location
                    </label>
                    <p className="text-white">{selectedApplicant.location}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Experience
                    </label>
                    <p className="text-white">{selectedApplicant.experience}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Applied Date
                    </label>
                    <p className="text-white">
                      {new Date(
                        selectedApplicant.appliedDate
                      ).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1">
                      Status
                    </label>
                    <span
                      className={`px-2 py-1 text-xs font-medium border rounded-md ${getStatusBadge(selectedApplicant.status)}`}
                    >
                      {selectedApplicant.status.charAt(0).toUpperCase() +
                        selectedApplicant.status.slice(1)}
                    </span>
                  </div>
                </div>

                {selectedApplicant.rating && (
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-2">
                      Rating
                    </label>
                    {renderStars(selectedApplicant.rating)}
                  </div>
                )}

                {selectedApplicant.coverLetter && (
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-2">
                      Cover Letter
                    </label>
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
                      <p className="text-zinc-300 whitespace-pre-wrap">
                        {selectedApplicant.coverLetter}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-4 pt-4 border-t border-zinc-800">
                  {selectedApplicant.resumeUrl && (
                    <button
                      onClick={() =>
                        window.open(selectedApplicant.resumeUrl, "_blank")
                      }
                      className="inline-flex items-center px-4 py-2 border border-zinc-700 rounded-lg text-sm font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-700 focus:ring-offset-zinc-950 transition-all"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download Resume
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedApplicant(null)}
                    className="px-4 py-2 border border-zinc-700 rounded-lg text-sm font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-700 focus:ring-offset-zinc-950 transition-all"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
