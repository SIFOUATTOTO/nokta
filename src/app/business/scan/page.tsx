"use client";

import Scanner from "@/components/Scanner";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle } from "lucide-react";

export default function BusinessScanPage() {
  const [scanResult, setScanResult] = useState<{ success: boolean; data?: string; error?: string } | null>(null);

  const handleScanSuccess = (decodedText: string) => {
    // Basic validation of Nokta QR payload
    if (decodedText.startsWith("NOKTA|")) {
      setScanResult({ success: true, data: decodedText });
    } else {
      setScanResult({ success: false, error: "Invalid QR Code" });
    }
  };

  const awardPoint = async () => {
    if (!scanResult?.data) return;

    try {
      const res = await fetch('/api/award-point', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: scanResult.data })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        alert("Point Awarded Successfully!");
        setScanResult(null); // Reset scanner
      } else {
        alert("Error: " + data.error);
        if (res.status === 429) {
          // Rate limit exceeded, keep scanner result if we want, or reset
        }
      }
    } catch (err) {
      alert("Network Error");
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6 pt-12 pb-24 h-full min-h-[calc(100vh-80px)]">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white mb-2">Scan Customer</h1>
        <p className="text-slate-400">Align the QR code within the frame.</p>
      </div>

      {!scanResult ? (
        <div className="flex-1 flex flex-col items-center justify-center -mt-8">
          <Scanner onScanSuccess={handleScanSuccess} />
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in zoom-in duration-300">
          {scanResult.success ? (
            <div className="flex flex-col items-center p-8 bg-slate-800 rounded-3xl w-full max-w-sm shadow-2xl border border-emerald-500/30">
              <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6">
                <CheckCircle2 className="w-12 h-12 text-emerald-500" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Valid Customer</h2>
              <p className="text-slate-400 text-center mb-8 text-sm break-all">
                Token: {scanResult.data?.split('|')[2]}
              </p>
              
              <div className="flex flex-col gap-3 w-full">
                <Button onClick={awardPoint} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-14 text-lg">
                  +1 Point
                </Button>
                <Button variant="outline" onClick={() => setScanResult(null)} className="w-full h-12">
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center p-8 bg-slate-800 rounded-3xl w-full max-w-sm shadow-2xl border border-red-500/30">
              <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
                <XCircle className="w-12 h-12 text-red-500" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Invalid Code</h2>
              <p className="text-slate-400 text-center mb-8">This QR code is not recognized.</p>
              
              <Button onClick={() => setScanResult(null)} className="w-full h-14 text-lg bg-slate-700 hover:bg-slate-600 text-white">
                Try Again
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
