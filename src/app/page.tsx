import Link from "next/link";
import { QrCode, ScanLine } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-slate-900">
      <div className="flex flex-col items-center text-center space-y-6 max-w-md w-full">
        {/* Logo/Icon */}
        <div className="w-24 h-24 bg-indigo-600 rounded-3xl rotate-12 flex items-center justify-center mb-4 shadow-xl shadow-indigo-600/20">
          <QrCode className="w-12 h-12 text-white -rotate-12" />
        </div>
        
        <h1 className="text-4xl font-bold tracking-tight text-white">
          Nokta <span className="text-indigo-400">نقطة</span>
        </h1>
        <p className="text-slate-400 text-lg">
          The premium digital loyalty experience for modern businesses.
        </p>

        <div className="grid grid-cols-1 w-full gap-4 pt-8">
          <Link
            href="/customer/login"
            className="flex items-center justify-center gap-3 w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-semibold transition-all active:scale-95 shadow-lg shadow-indigo-600/25"
          >
            <QrCode className="w-5 h-5" />
            Customer Wallet
          </Link>
          
          <Link
            href="/business/login"
            className="flex items-center justify-center gap-3 w-full py-4 px-6 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-2xl font-semibold transition-all active:scale-95"
          >
            <ScanLine className="w-5 h-5" />
            Business Scanner
          </Link>
        </div>
      </div>
    </main>
  );
}
