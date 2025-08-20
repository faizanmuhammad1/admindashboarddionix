import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Link, useLocation } from "@tanstack/react-router";
import {
  Home,
  User,
  Settings,
  BarChart3,
  FileText,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  Users,
  Briefcase,
} from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  const navigation = [
    { name: "Dashboard", href: "/", icon: Home },
    {
      name: "Analytics",
      href: "/analytics",
      icon: BarChart3,
    },
    {
      name: "Reports",
      href: "/reports",
      icon: FileText,
    },
    { name: "Jobs", href: "/jobs", icon: Briefcase },
    { name: "Users", href: "/users", icon: Users },
    { name: "Profile", href: "/profile", icon: User },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  const isCurrentPath = (href: string) => {
    if (href === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Mobile sidebar */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? "block" : "hidden"}`}
      >
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
        <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-zinc-950 border-r border-zinc-800">
          <div className="flex h-16 shrink-0 items-center justify-between px-4 border-b border-zinc-800">
            <h1 className="text-xl font-bold text-white">DionixAdmin</h1>
            <button
              type="button"
              className="text-zinc-400 hover:text-white transition-colors"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-4">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`${
                  isCurrentPath(item.href)
                    ? "bg-zinc-800 text-white border border-zinc-700"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                } group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200`}
              >
                <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                {item.name}
              </Link>
            ))}
          </nav>
          <div className="border-t border-zinc-800 p-4">
            <button
              onClick={logout}
              className="flex w-full items-center px-3 py-2 text-sm font-medium text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-lg transition-all duration-200"
            >
              <LogOut className="mr-3 h-5 w-5 flex-shrink-0" />
              Sign out
            </button>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex min-h-0 flex-1 flex-col bg-zinc-950 border-r border-zinc-800">
          <div className="flex h-16 shrink-0 items-center px-4 border-b border-zinc-800">
            <h1 className="text-xl font-bold text-white">DionixAdmin</h1>
          </div>
          <div className="flex flex-1 flex-col overflow-y-auto">
            <nav className="flex-1 space-y-1 px-3 py-4">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`${
                    isCurrentPath(item.href)
                      ? "bg-zinc-800 text-white border border-zinc-700"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                  } group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200`}
                >
                  <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                  {item.name}
                </Link>
              ))}
            </nav>
            <div className="border-t border-zinc-800 p-4">
              <div className="flex items-center mb-4 p-3 rounded-lg bg-zinc-900 border border-zinc-800">
                <div className="h-10 w-10 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700">
                  <User className="h-5 w-5 text-zinc-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-white">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-zinc-400">{user?.email}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="flex w-full items-center px-3 py-2 text-sm font-medium text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-lg transition-all duration-200"
              >
                <LogOut className="mr-3 h-5 w-5 flex-shrink-0" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top navigation */}
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur supports-[backdrop-filter]:bg-zinc-950/60 px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          <button
            type="button"
            className="-m-2.5 p-2.5 text-zinc-400 hover:text-white transition-colors lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
            <div className="relative flex flex-1 items-center max-w-lg">
              <Search className="pointer-events-none absolute inset-y-0 left-0 h-full w-5 text-zinc-500 ml-3" />
              <input
                className="block h-10 w-full rounded-lg border border-zinc-800 bg-zinc-900 py-0 pl-10 pr-4 text-white placeholder:text-zinc-500 focus:border-zinc-700 focus:ring-2 focus:ring-zinc-700 focus:ring-offset-2 focus:ring-offset-zinc-950 sm:text-sm transition-all"
                placeholder="Search..."
                type="search"
              />
            </div>
            <div className="flex items-center gap-x-4 lg:gap-x-6">
              <button
                type="button"
                className="-m-2.5 p-2.5 text-zinc-400 hover:text-white transition-colors"
              >
                <Bell className="h-6 w-6" />
              </button>

              <div className="h-6 w-px bg-zinc-800 lg:block" />

              <div className="flex items-center gap-x-3">
                <div className="h-8 w-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                  <User className="h-4 w-4 text-zinc-400" />
                </div>
                <span className="hidden text-sm font-medium leading-6 text-white lg:block">
                  {user?.firstName} {user?.lastName}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="py-6 bg-black min-h-screen">
          <div className="px-4 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
