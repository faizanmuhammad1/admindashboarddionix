import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { X, Plus, Trash2 } from "lucide-react";
import { Job, JobFormData } from "../types/jobs";

interface JobFormProps {
  job?: Job;
  onClose: () => void;
  onSave: (jobData: JobFormData) => void;
}

export function JobForm({ job, onClose, onSave }: JobFormProps) {
  const [requirements, setRequirements] = useState<string[]>([""]);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<JobFormData>({
    defaultValues: {
      title: "",
      department: "",
      location: "",
      type: "full-time",
      salaryMin: "",
      salaryMax: "",
      description: "",
      requirements: [],
      closingDate: "",
      status: "draft",
    },
  });

  useEffect(() => {
    if (job) {
      setValue("title", job.title);
      setValue("department", job.department);
      setValue("location", job.location);
      setValue("type", job.type);
      setValue("description", job.description);
      setValue("closingDate", job.closingDate);
      setValue("status", job.status === "closed" ? "active" : job.status);

      // Parse salary range
      const salaryParts = job.salaryRange.match(/[\d,]+/g);
      if (salaryParts && salaryParts.length >= 2) {
        setValue("salaryMin", salaryParts[0].replace(/,/g, ""));
        setValue("salaryMax", salaryParts[1].replace(/,/g, ""));
      }

      setRequirements(job.requirements.length > 0 ? job.requirements : [""]);
    }
  }, [job, setValue]);

  const addRequirement = () => {
    setRequirements([...requirements, ""]);
  };

  const removeRequirement = (index: number) => {
    if (requirements.length > 1) {
      setRequirements(requirements.filter((_, i) => i !== index));
    }
  };

  const updateRequirement = (index: number, value: string) => {
    const newRequirements = [...requirements];
    newRequirements[index] = value;
    setRequirements(newRequirements);
  };

  const onSubmit = async (data: JobFormData) => {
    setIsLoading(true);
    try {
      const filteredRequirements = requirements.filter(
        (req) => req.trim() !== ""
      );
      const jobData = {
        ...data,
        requirements: filteredRequirements,
      };
      await onSave(jobData);
      onClose();
    } catch (error) {
      console.error("Error saving job:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          onClick={onClose}
        />

        <div className="relative bg-zinc-950 rounded-lg border border-zinc-800 shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-6 border-b border-zinc-800">
            <h2 className="text-xl font-semibold text-white">
              {job ? "Edit Job" : "Create New Job"}
            </h2>
            <button
              onClick={onClose}
              className="text-zinc-400 hover:text-white transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Job Title *
                </label>
                <input
                  {...register("title", { required: "Job title is required" })}
                  type="text"
                  className="w-full px-4 py-3 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-zinc-500"
                  placeholder="e.g. Senior Frontend Developer"
                />
                {errors.title && (
                  <p className="mt-2 text-sm text-red-400">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Department *
                </label>
                <input
                  {...register("department", {
                    required: "Department is required",
                  })}
                  type="text"
                  className="w-full px-4 py-3 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-zinc-500"
                  placeholder="e.g. Engineering"
                />
                {errors.department && (
                  <p className="mt-2 text-sm text-red-400">
                    {errors.department.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Location *
                </label>
                <input
                  {...register("location", {
                    required: "Location is required",
                  })}
                  type="text"
                  className="w-full px-4 py-3 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-zinc-500"
                  placeholder="e.g. Remote, New York, NY"
                />
                {errors.location && (
                  <p className="mt-2 text-sm text-red-400">
                    {errors.location.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Job Type *
                </label>
                <select
                  {...register("type", { required: "Job type is required" })}
                  className="w-full px-4 py-3 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                >
                  <option value="full-time">Full Time</option>
                  <option value="part-time">Part Time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </select>
                {errors.type && (
                  <p className="mt-2 text-sm text-red-400">
                    {errors.type.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Minimum Salary *
                </label>
                <input
                  {...register("salaryMin", {
                    required: "Minimum salary is required",
                  })}
                  type="number"
                  className="w-full px-4 py-3 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-zinc-500"
                  placeholder="e.g. 50000"
                />
                {errors.salaryMin && (
                  <p className="mt-2 text-sm text-red-400">
                    {errors.salaryMin.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Maximum Salary *
                </label>
                <input
                  {...register("salaryMax", {
                    required: "Maximum salary is required",
                  })}
                  type="number"
                  className="w-full px-4 py-3 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-zinc-500"
                  placeholder="e.g. 80000"
                />
                {errors.salaryMax && (
                  <p className="mt-2 text-sm text-red-400">
                    {errors.salaryMax.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Application Deadline *
                </label>
                <input
                  {...register("closingDate", {
                    required: "Closing date is required",
                  })}
                  type="date"
                  className="w-full px-4 py-3 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                {errors.closingDate && (
                  <p className="mt-2 text-sm text-red-400">
                    {errors.closingDate.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Status *
                </label>
                <select
                  {...register("status", { required: "Status is required" })}
                  className="w-full px-4 py-3 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                </select>
                {errors.status && (
                  <p className="mt-2 text-sm text-red-400">
                    {errors.status.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Job Description *
              </label>
              <textarea
                {...register("description", {
                  required: "Job description is required",
                })}
                rows={6}
                className="w-full px-4 py-3 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-zinc-500 resize-vertical"
                placeholder="Describe the role, responsibilities, and what you're looking for..."
              />
              {errors.description && (
                <p className="mt-2 text-sm text-red-400">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-medium text-zinc-300">
                  Requirements
                </label>
                <button
                  type="button"
                  onClick={addRequirement}
                  className="inline-flex items-center px-3 py-1 border border-zinc-700 rounded-lg text-sm font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-700 focus:ring-offset-zinc-950 transition-all"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </button>
              </div>
              <div className="space-y-3">
                {requirements.map((requirement, index) => (
                  <div key={index} className="flex gap-3">
                    <input
                      type="text"
                      value={requirement}
                      onChange={(e) => updateRequirement(index, e.target.value)}
                      className="flex-1 px-4 py-3 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-zinc-500"
                      placeholder="e.g. 3+ years experience with React"
                    />
                    {requirements.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeRequirement(index)}
                        className="px-3 py-3 border border-red-700 rounded-lg text-red-300 bg-red-900/50 hover:bg-red-900 hover:text-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-700 focus:ring-offset-zinc-950 transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-6 border-t border-zinc-800">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 border border-zinc-700 rounded-lg text-sm font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-700 focus:ring-offset-zinc-950 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-3 border border-blue-500 rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-zinc-950 disabled:opacity-50 transition-all"
              >
                {isLoading ? "Saving..." : job ? "Update Job" : "Create Job"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
