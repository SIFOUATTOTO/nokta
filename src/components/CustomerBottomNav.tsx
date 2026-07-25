"use client";

import Link from "next/link";
import { QrCode, Home, User, X } from "lucide-react";
import { useState } from "react";
import DynamicQRCode from "./DynamicQRCode";
import { Button } from "./ui/button";

export default function CustomerBottomNav({ customerId, totpSecret }: { customerId: string, totpSecret: string }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-slate-900 border-t border-slate-800 z-40 px-6 pb-safe">
        <div className="max-w-md mx-auto h-full flex items-center justify-between">
          <Link
            href="/customer"
            className="flex flex-col items-center justify-center w-16 text-slate-400 hover:text-indigo-400 transition-colors"
          >
            <Home className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">Home</span>
          </Link>
          
          <div className="relative -top-6">
            <div className="absolute inset-0 bg-indigo-500 rounded-full blur opacity-40 animate-pulse-fast"></div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="relative flex items-center justify-center w-16 h-16 bg-indigo-600 text-white rounded-full shadow-lg border-4 border-slate-900 active:scale-95 transition-transform"
            >
              <QrCode className="w-7 h-7" />
            </button>
          </div>

          <Link
            href="/customer/profile"
            className="flex flex-col items-center justify-center w-16 text-slate-400 hover:text-indigo-400 transition-colors"
          >
            <User className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">Profile</span>
          </Link>
        </div>
      </nav>

      {/* QR Code Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 rounded-3xl p-6 w-full max-w-sm flex flex-col items-center shadow-2xl border border-slate-800 relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h2 className="text-2xl font-bold text-white mb-2 mt-4">Your Wallet Card</h2>
            <p className="text-slate-400 text-center mb-8 text-sm">
              Present this code to the business to earn points.
            </p>

            <DynamicQRCode customerId={customerId} totpSecret={totpSecret} />
            
            <Button 
              variant="secondary" 
              className="w-full mt-8"
              onClick={() => setIsModalOpen(false)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
