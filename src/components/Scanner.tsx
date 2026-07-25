"use client";

import { useEffect, useState, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Button } from "./ui/button";

interface ScannerProps {
  onScanSuccess: (decodedText: string) => void;
}

export default function Scanner({ onScanSuccess }: ScannerProps) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scannerStarted, setScannerStarted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const startScanner = async () => {
    try {
      // First explicitly ask for camera permission
      const cameras = await Html5Qrcode.getCameras();
      if (cameras && cameras.length > 0) {
        setHasPermission(true);
        
        // Wait for state update to render the reader div if it was hidden
        setTimeout(async () => {
          try {
            if (!scannerRef.current) {
              scannerRef.current = new Html5Qrcode("reader");
            }
            
            await scannerRef.current.start(
              { facingMode: "environment" },
              {
                fps: 10,
                qrbox: { width: 250, height: 250 },
              },
              (decodedText) => {
                if (navigator.vibrate) {
                  navigator.vibrate(200);
                }
                if (scannerRef.current?.isScanning) {
                  scannerRef.current.stop().then(() => {
                    onScanSuccess(decodedText);
                  }).catch(console.error);
                }
              },
              (errorMessage) => {
                // Ignore parse errors as they happen constantly during scanning
              }
            );
            setScannerStarted(true);
          } catch (err: any) {
            console.error("Failed to start scanner stream:", err);
            setErrorMsg(err?.message || "Failed to start camera stream.");
          }
        }, 100);
      } else {
        setHasPermission(false);
        setErrorMsg("No cameras found on your device.");
      }
    } catch (err: any) {
      console.error("Failed to get cameras:", err);
      setHasPermission(false);
      setErrorMsg(err?.message || "Permission denied.");
    }
  };

  useEffect(() => {
    startScanner();

    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  if (hasPermission === false || errorMsg) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-center w-full max-w-sm mx-auto bg-slate-800 rounded-3xl border border-slate-700 shadow-xl">
        <p className="text-slate-300 mb-2">Camera Access Required</p>
        <p className="text-red-400 text-sm mb-6">{errorMsg}</p>
        <Button onClick={() => { setErrorMsg(""); startScanner(); }} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
          Retry Camera
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto relative rounded-3xl overflow-hidden shadow-2xl bg-black">
      {/* Animated corner borders simulating a scanner */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-emerald-500 rounded-tl-3xl"></div>
        <div className="absolute top-0 right-0 w-16 h-16 border-t-4 border-r-4 border-emerald-500 rounded-tr-3xl"></div>
        <div className="absolute bottom-0 left-0 w-16 h-16 border-b-4 border-l-4 border-emerald-500 rounded-bl-3xl"></div>
        <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-emerald-500 rounded-br-3xl"></div>
        
        {/* Scanning line animation */}
        {scannerStarted && (
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-emerald-500 shadow-[0_0_8px_2px_rgba(16,185,129,0.5)] animate-[scan_2s_ease-in-out_infinite]" />
        )}
      </div>

      <div id="reader" className="w-full aspect-[4/5] object-cover"></div>
    </div>
  );
}
