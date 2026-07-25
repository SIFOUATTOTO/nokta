import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Coffee, Store } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function CustomerDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/customer/login");
  }

  // Fetch loyalty points for this user, joining with the businesses table
  const { data: loyaltyCards } = await supabase
    .from('loyalty_cards')
    .select('points, businesses(name)')
    .eq('customer_id', user.id);

  return (
    <div className="flex flex-col gap-8 p-6 pt-12 pb-24">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">My Wallet</h1>
        <p className="text-slate-400">Present your Nokta code to earn points.</p>
      </div>

      {/* Loyalty Progress Cards */}
      <div className="flex flex-col gap-4 mt-2">
        <h2 className="text-xl font-semibold text-white mb-2">Your Rewards</h2>

        {!loyaltyCards || loyaltyCards.length === 0 ? (
          <div className="text-center p-8 bg-slate-800/50 rounded-2xl border border-slate-800">
            <p className="text-slate-400">You haven't collected any points yet. Visit a partner business to get started!</p>
          </div>
        ) : (
          loyaltyCards.map((card: any, idx: number) => {
            const points = card.points;
            const target = 10;
            const progress = Math.min((points / target) * 100, 100);
            const businessName = card.businesses?.name || "Partner Business";

            return (
              <Card key={idx}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
                        <Store className="w-5 h-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{businessName}</CardTitle>
                        <CardDescription>Free Reward at 10 points</CardDescription>
                      </div>
                    </div>
                    <span className="text-xl font-bold text-indigo-400">{points}/{target}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <Progress value={progress} className="h-3" />
                  <p className="text-xs text-slate-400 mt-3 text-right">
                    {points >= target ? "Reward ready!" : `${target - points} points to go!`}
                  </p>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
