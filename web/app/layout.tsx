// app/layout.tsx
import "./globals.css";
import Link from "next/link";
import { AuthProvider } from "../lib/auth-context";
import Navigation from "./Navigation";
import { Providers } from "./providers";
import { ToastContainer } from "./components/ToastContainer";

export const metadata = {
  title: "FanTravels - UNESCO Sites & Fandoms",
  description: "Discover UNESCO World Heritage Sites connected to your favorite fandoms",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          <AuthProvider>
            <Navigation />
            <div className="min-h-screen">
              {children}
            </div>
        <footer className="bg-gray-900 text-gray-400 py-12 mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h3 className="text-white font-bold mb-4">FanTravels</h3>
                <p className="text-sm">
                  Connecting fandoms with UNESCO World Heritage Sites around the globe.
                </p>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Quick Links</h4>
                <ul className="space-y-2 text-sm">
                  <li><Link href="/fandoms" className="hover:text-white transition-colors">Fandoms</Link></li>
                  <li><Link href="/map" className="hover:text-white transition-colors">Map</Link></li>
                  <li><Link href="/add" className="hover:text-white transition-colors">Add Site</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">About</h4>
                <p className="text-sm">
                  Share your travels, connect with fans, and explore the world's most amazing places.
                </p>
              </div>
            </div>
            <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
              <p>&copy; 2025 FanTravels. All rights reserved.</p>
            </div>
          </div>
        </footer>
            <ToastContainer />
          </AuthProvider>
        </Providers>
      </body>
    </html>
  );
}
