// app/Navigation.tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../lib/auth-context";
import { Shield } from "lucide-react";
import { ThemeToggle } from "./components/ThemeToggle";
import UserStatsPill from "./components/UserStatsPill";

export default function Navigation() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main nav row */}
        <div className="flex items-center justify-between h-20 gap-6">
          {/* LEFT: logo */}
          <div className="flex items-center">
            <Link
              href="/"
              className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent hover:from-blue-700 hover:to-purple-700 transition-all"
            >
              FanTravels
            </Link>
          </div>

          {/* CENTER: nav links */}
          <div className="flex items-center gap-6">
            <Link
              href="/fandoms"
              className="text-gray-700 hover:text-gray-900 font-medium transition-colors"
            >
              Fandoms
            </Link>
            <Link
              href="/map"
              className="text-gray-700 hover:text-gray-900 font-medium transition-colors"
            >
              Map
            </Link>
            <Link
              href="/add"
              className="text-gray-700 hover:text-gray-900 font-medium transition-colors"
            >
              Add Site
            </Link>

            {/* Admin Link - Only show for admin users */}
            {user?.is_admin && (
              <Link
                href="/admin/fandoms"
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium hover:from-orange-600 hover:to-red-600 transition-all shadow-sm"
              >
                <Shield className="w-4 h-4" />
                Admin
              </Link>
            )}

            {/* Theme toggle from your friends' changes */}
            <ThemeToggle />

            {/* Badges link from your gamification changes */}
            {!loading && user && (
              <Link
                href="/badges"
                className="text-xs font-medium text-yellow-600 hover:text-yellow-700 hover:underline"
              >
                🏆 Badges
              </Link>
            )}
          </div>

          {/* RIGHT: stats + user / auth */}
          <div className="flex items-center gap-4">
            {/* XP pill only when logged in */}
            {!loading && user && (
              <div className="hidden md:block">
                <UserStatsPill />
              </div>
            )}

            {!loading && user && (
              <>
                <span className="text-sm text-gray-600">
                  {user.username}
                </span>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 text-sm font-medium hover:bg-gray-300 transition-colors"
                >
                  Logout
                </button>
              </>
            )}

            {!loading && !user && (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-100 transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
