import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/contexts/AuthContext";
import { AuthComponent } from "@/components/AuthComponent";
import { Dashboard } from "@/components/Dashboard";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading dashboard..." />;
  }

  if (!isAuthenticated || !user) {
    return <AuthComponent />;
  }

  return <Dashboard />;
}
