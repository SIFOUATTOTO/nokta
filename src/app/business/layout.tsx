import Link from "next/link";
import { LayoutDashboard, Scan, Settings } from "lucide-react";

export default function BusinessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen pb-20 bg-slate-900">
      <main className="flex-1 w-full max-w-md mx-auto relative">{children}</main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-slate-950 border-t border-slate-800 z-50 px-6 pb-safe">
        <div className="max-w-md mx-auto h-full flex items-center justify-between">
          <Link
            href="/business/dashboard"
            className="flex flex-col items-center justify-center w-16 text-slate-400 hover:text-emerald-400 transition-colors"
          >
            <LayoutDashboard className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">Dash</span>
          </Link>
          
          <div className="relative -top-6">
            <div className="absolute inset-0 bg-emerald-500 rounded-full blur opacity-40"></div>
            <Link
              href="/business/scan"
              className="relative flex items-center justify-center w-16 h-16 bg-emerald-600 text-white rounded-full shadow-lg border-4 border-slate-950 active:scale-95 transition-transform"
            >
              <Scan className="w-7 h-7" />
            </Link>
          </div>

          <Link
            href="/business/settings"
            className="flex flex-col items-center justify-center w-16 text-slate-400 hover:text-emerald-400 transition-colors"
          >
            <Settings className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">Settings</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
