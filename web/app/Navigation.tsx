// app/Navigation.tsx
"use client";

import Link from "next/link";
import { useAuth } from "../lib/auth-context";
import { useRouter, usePathname } from "next/navigation";
import { Theater, Map, Plus, LogOut, LogIn, UserPlus, Shield } from "lucide-react";
import { ThemeToggle } from "./components/ThemeToggle";

export default function Navigation() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  // Hide navigation on map page
  if (pathname === "/map") {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 transition-colors">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link
            href="/"
            className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent hover:from-blue-700 hover:to-purple-700 transition-all"
          >
            FanTravels
          </Link>
          <div className="flex items-center gap-6">
            <Link
              href="/fandoms"
              className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium transition-colors"
            >
              <Theater className="w-4 h-4" />
              Fandoms
            </Link>
            <Link
              href="/map"
              className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium transition-colors"
            >
              <Map className="w-4 h-4" />
              Map
            </Link>
            <Link
              href="/add"
              className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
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

            <ThemeToggle />

            {!loading && (
              <>
                {user ? (
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {user.username}
                    </span>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm font-medium hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <Link
                      href="/login"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-700 dark:text-gray-300 text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <LogIn className="w-4 h-4" />
                      Login
                    </Link>
                    <Link
                      href="/register"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-900 dark:bg-blue-600 text-white text-sm font-medium hover:bg-gray-800 dark:hover:bg-blue-700 transition-colors"
                    >
                      <UserPlus className="w-4 h-4" />
                      Sign Up
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
