import { DashboardLayout } from "../components/DashboardLayout";
import {
  Users,
  Activity,
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

export function Dashboard() {
  const stats = [
    {
      title: "Total Users",
      value: "12,345",
      change: "+5.2%",
      changeType: "increase" as const,
      icon: Users,
    },
    {
      title: "Active Sessions",
      value: "2,345",
      change: "+12.5%",
      changeType: "increase" as const,
      icon: Activity,
    },
    {
      title: "Revenue",
      value: "$54,321",
      change: "+8.1%",
      changeType: "increase" as const,
      icon: DollarSign,
    },
    {
      title: "Growth",
      value: "23.4%",
      change: "-2.1%",
      changeType: "decrease" as const,
      icon: TrendingUp,
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-zinc-950 border border-zinc-800 overflow-hidden shadow-lg rounded-xl">
          <div className="p-6">
            <h1 className="text-2xl font-bold text-white">
              Welcome to DionixAdmin
            </h1>
            <p className="mt-2 text-zinc-400">
              Monitor your application performance and manage your users from
              this dashboard.
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="bg-zinc-950 border border-zinc-800 overflow-hidden shadow-lg rounded-xl hover:border-zinc-700 transition-all duration-200"
            >
              <div className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="p-3 bg-zinc-900 rounded-lg border border-zinc-800">
                      <stat.icon className="h-6 w-6 text-blue-400" />
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-zinc-400 truncate">
                        {stat.title}
                      </dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-white">
                          {stat.value}
                        </div>
                        <div
                          className={`ml-2 flex items-baseline text-sm font-semibold ${
                            stat.changeType === "increase"
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {stat.changeType === "increase" ? (
                            <ArrowUpRight className="self-center flex-shrink-0 h-4 w-4" />
                          ) : (
                            <ArrowDownRight className="self-center flex-shrink-0 h-4 w-4" />
                          )}
                          <span className="sr-only">
                            {stat.changeType === "increase"
                              ? "Increased"
                              : "Decreased"}{" "}
                            by
                          </span>
                          {stat.change}
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Activity Chart */}
          <div className="bg-zinc-950 border border-zinc-800 overflow-hidden shadow-lg rounded-xl">
            <div className="p-6">
              <h3 className="text-lg font-medium text-white mb-6">
                Recent Activity
              </h3>
              <div className="space-y-4">
                {[
                  {
                    action: "New user registration",
                    time: "2 minutes ago",
                    user: "john@example.com",
                  },
                  {
                    action: "Profile updated",
                    time: "5 minutes ago",
                    user: "jane@example.com",
                  },
                  {
                    action: "Password changed",
                    time: "10 minutes ago",
                    user: "bob@example.com",
                  },
                  {
                    action: "New user registration",
                    time: "15 minutes ago",
                    user: "alice@example.com",
                  },
                ].map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 p-3 rounded-lg bg-zinc-900 border border-zinc-800"
                  >
                    <div className="flex-shrink-0">
                      <div className="h-2 w-2 bg-blue-400 rounded-full"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white font-medium">
                        {activity.action}
                      </p>
                      <p className="text-xs text-zinc-400">{activity.user}</p>
                    </div>
                    <div className="flex-shrink-0 text-xs text-zinc-500">
                      {activity.time}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* System Status */}
          <div className="bg-zinc-950 border border-zinc-800 overflow-hidden shadow-lg rounded-xl">
            <div className="p-6">
              <h3 className="text-lg font-medium text-white mb-6">
                System Status
              </h3>
              <div className="space-y-4">
                {[
                  {
                    service: "Database",
                    status: "Operational",
                    uptime: "99.9%",
                  },
                  {
                    service: "API Server",
                    status: "Operational",
                    uptime: "99.8%",
                  },
                  {
                    service: "Authentication",
                    status: "Operational",
                    uptime: "100%",
                  },
                  {
                    service: "File Storage",
                    status: "Operational",
                    uptime: "99.7%",
                  },
                ].map((service, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg bg-zinc-900 border border-zinc-800"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="h-2 w-2 bg-green-400 rounded-full"></div>
                      <span className="text-sm text-white font-medium">
                        {service.service}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full">
                        {service.status}
                      </span>
                      <span className="text-xs text-zinc-400">
                        {service.uptime}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-zinc-950 border border-zinc-800 overflow-hidden shadow-lg rounded-xl">
          <div className="p-6">
            <h3 className="text-lg font-medium text-white mb-6">
              Quick Actions
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Add User",
                  description: "Create a new user account",
                  color: "bg-blue-600 hover:bg-blue-700 border-blue-500",
                },
                {
                  title: "View Reports",
                  description: "Check analytics and reports",
                  color: "bg-green-600 hover:bg-green-700 border-green-500",
                },
                {
                  title: "System Settings",
                  description: "Configure system preferences",
                  color: "bg-purple-600 hover:bg-purple-700 border-purple-500",
                },
                {
                  title: "Export Data",
                  description: "Download user and system data",
                  color: "bg-orange-600 hover:bg-orange-700 border-orange-500",
                },
              ].map((action, index) => (
                <button
                  key={index}
                  className={`${action.color} text-white p-4 rounded-lg text-left transition-all duration-200 border shadow-lg hover:shadow-xl transform hover:-translate-y-0.5`}
                >
                  <h4 className="text-sm font-medium">{action.title}</h4>
                  <p className="text-xs opacity-90 mt-1">
                    {action.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
