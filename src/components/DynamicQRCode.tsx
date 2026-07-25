"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

export default function DynamicQRCode({ customerId, totpSecret }: { customerId: string, totpSecret: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [timeLeft, setTimeLeft] = useState(60);

  useEffect(() => {
    const generateQR = async () => {
      if (!canvasRef.current) return;
      
      const step = Math.floor(Date.now() / 60000);
      // Create a mock secure hash using the secret
      const token = btoa(`${totpSecret}-${step}`);
      
      // Payload structure: Nokta|CustomerID|TOTPToken
      const payload = `NOKTA|${customerId}|${token}`;
      
      try {
        await QRCode.toCanvas(canvasRef.current, payload, {
          width: 250,
          margin: 1,
          color: {
            dark: "#0F172A", // Slate 900
            light: "#FFFFFF", // White
          },
        });
      } catch (err) {
        console.error("QR Code generation failed", err);
      }
    };

    generateQR();

    const interval = setInterval(() => {
      const epoch = Math.floor(Date.now() / 1000);
      const remaining = 60 - (epoch % 60);
      setTimeLeft(remaining);
      
      if (remaining === 60 || remaining === 0) {
        generateQR();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-white rounded-3xl shadow-xl">
      <div className="relative">
        <canvas ref={canvasRef} className="rounded-xl" />
        {/* Optional Logo overlay could go here */}
      </div>
      <div className="mt-6 flex items-center justify-between w-full px-2">
        <span className="text-sm font-medium text-slate-500">Auto-updates in</span>
        <div className="flex items-center space-x-2">
          <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-500 transition-all duration-1000 ease-linear"
              style={{ width: `${(timeLeft / 60) * 100}%` }}
            />
          </div>
          <span className="text-xs font-bold text-indigo-600 w-6 text-right">{timeLeft}s</span>
        </div>
      </div>
    </div>
  );
}
