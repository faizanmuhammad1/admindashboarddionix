import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/DashboardLayout";
import { UserProfile } from "@/components/UserProfile";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export const Route = createFileRoute("/profile")({
  component: Profile,
});

function Profile() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <DashboardLayout>
        <LoadingSpinner text="Loading profile..." />
      </DashboardLayout>
    );
  }

  if (!user) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-zinc-400">No user data available</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <UserProfile user={user} />
    </DashboardLayout>
  );
}
