import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Jobs } from "@/components/Jobs";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export const Route = createFileRoute("/jobs")({
  component: JobsPage,
});

function JobsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <DashboardLayout>
        <LoadingSpinner text="Loading jobs..." />
      </DashboardLayout>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-zinc-400">
            Please log in to access job management
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Jobs />
    </DashboardLayout>
  );
}
