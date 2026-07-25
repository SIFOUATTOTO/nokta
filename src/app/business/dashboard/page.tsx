import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, ScanLine, TrendingUp } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function BusinessDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/business/login");
  }

  // Fetch business info
  const { data: business } = await supabase
    .from('businesses')
    .select('name')
    .eq('id', user.id)
    .single();

  const businessName = business?.name || "Your Business";

  // Fetch today's scans count
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const { count: scansToday } = await supabase
    .from('scan_history')
    .select('*', { count: 'exact', head: true })
    .eq('business_id', user.id)
    .gte('created_at', today.toISOString());

  // Fetch total unique customers
  const { data: uniqueCustomers } = await supabase
    .from('loyalty_cards')
    .select('customer_id')
    .eq('business_id', user.id);
  const activeUsers = uniqueCustomers?.length || 0;

  // Fetch recent scans
  const { data: recentScans } = await supabase
    .from('scan_history')
    .select('id, customer_id, created_at')
    .eq('business_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5);

  return (
    <div className="flex flex-col gap-8 p-6 pt-12 pb-24">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">{businessName}</h1>
        <p className="text-slate-400">Welcome back, Admin.</p>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-emerald-900/20 border-emerald-500/20">
          <CardHeader className="p-4 pb-2">
            <ScanLine className="w-6 h-6 text-emerald-400 mb-2" />
            <CardDescription className="text-emerald-200/70">Scans Today</CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <span className="text-3xl font-bold text-emerald-400">{scansToday || 0}</span>
          </CardContent>
        </Card>

        <Card className="bg-indigo-900/20 border-indigo-500/20">
          <CardHeader className="p-4 pb-2">
            <Users className="w-6 h-6 text-indigo-400 mb-2" />
            <CardDescription className="text-indigo-200/70">Active Users</CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <span className="text-3xl font-bold text-indigo-400">{activeUsers}</span>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Recent Scans</h2>
          <span className="text-sm text-indigo-400 cursor-pointer">View All</span>
        </div>
        
        <div className="flex flex-col gap-3">
          {!recentScans || recentScans.length === 0 ? (
            <p className="text-slate-500 text-sm">No recent scans.</p>
          ) : (
            recentScans.map((scan: any) => {
              const date = new Date(scan.created_at);
              const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              const shortId = scan.customer_id.substring(0, 6);

              return (
                <div key={scan.id} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center text-slate-300">
                      <UserIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Customer #{shortId}</p>
                      <p className="text-xs text-slate-400">Today at {timeString}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-emerald-400">+1 Pt</span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function UserIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}
