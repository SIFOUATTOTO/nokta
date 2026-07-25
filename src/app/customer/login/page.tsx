"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { QrCode } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function CustomerLogin() {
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
            data: { role: 'customer' }
          }
        });
        if (error) throw error;
        // In local dev without SMTP, signup often automatically logs in
        // if confirm email is disabled. Otherwise it requires confirmation.
        alert("If email confirmation is enabled, check your email. Otherwise you are signed up!");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push("/customer");
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] p-6">
      <div className="w-20 h-20 bg-indigo-600 rounded-3xl rotate-12 flex items-center justify-center mb-8 shadow-xl">
        <QrCode className="w-10 h-10 text-white -rotate-12" />
      </div>
      
      <h1 className="text-2xl font-bold text-white mb-2">Customer Wallet</h1>
      <p className="text-slate-400 text-center mb-8">Sign in or create an account to view your points.</p>

      {error && <p className="text-red-400 mb-4 text-sm text-center">{error}</p>}

      <div className="w-full max-w-sm space-y-4">
        <input 
          type="email" 
          placeholder="Email Address" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full h-14 bg-slate-800 border border-slate-700 rounded-xl px-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input 
          type="password" 
          placeholder="Password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full h-14 bg-slate-800 border border-slate-700 rounded-xl px-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        
        <Button 
          className="w-full h-14 text-lg" 
          onClick={() => handleAuth(false)} 
          disabled={loading}
        >
          {loading ? "Please wait..." : "Sign In"}
        </Button>
        <Button 
          variant="secondary" 
          className="w-full h-14 text-lg bg-transparent border border-slate-700 text-white" 
          onClick={() => handleAuth(true)} 
          disabled={loading}
        >
          Create Account
        </Button>
      </div>
    </div>
  );
}
