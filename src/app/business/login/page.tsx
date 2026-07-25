"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ScanLine } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function BusinessLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const handleAuth = async (isSignUp: boolean) => {
    setLoading(true);
    setError("");
    
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { role: 'business' }
          }
        });
        if (error) throw error;
        alert("If email confirmation is enabled, check your email. Otherwise you are signed up!");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push("/business/dashboard");
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] p-6">
      <div className="w-20 h-20 bg-slate-800 border border-slate-700 rounded-3xl flex items-center justify-center mb-8 shadow-xl">
        <ScanLine className="w-10 h-10 text-emerald-400" />
      </div>
      
      <h1 className="text-2xl font-bold text-white mb-2">Business Portal</h1>
      <p className="text-slate-400 text-center mb-8">Secure login for Nokta partners.</p>

      {error && <p className="text-red-400 mb-4 text-sm text-center">{error}</p>}

      <div className="w-full max-w-sm space-y-4">
        <input 
          type="email" 
          placeholder="Business Email" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full h-14 bg-slate-800 border border-slate-700 rounded-xl px-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <input 
          type="password" 
          placeholder="Password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full h-14 bg-slate-800 border border-slate-700 rounded-xl px-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        
        <Button 
          className="w-full h-14 text-lg bg-emerald-600 hover:bg-emerald-700 text-white" 
          onClick={() => handleAuth(false)} 
          disabled={loading}
        >
          {loading ? "Please wait..." : "Login"}
        </Button>
        <Button 
          variant="secondary" 
          className="w-full h-14 text-lg bg-transparent border border-slate-700 text-white" 
          onClick={() => handleAuth(true)} 
          disabled={loading}
        >
          Register Business
        </Button>
      </div>
    </div>
  );
}
