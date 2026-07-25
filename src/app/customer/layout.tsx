import CustomerBottomNav from "@/components/CustomerBottomNav";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // If no user but trying to access customer routes (proxy should handle this mostly, but good to check)
  let customerId = "";
  let totpSecret = "";

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, totp_secret')
      .eq('id', user.id)
      .single();
    
    if (profile) {
      customerId = profile.id;
      totpSecret = profile.totp_secret;
    }
  }

  return (
    <div className="flex flex-col min-h-screen pb-20 bg-slate-950">
      <main className="flex-1 w-full max-w-md mx-auto relative">{children}</main>
      <CustomerBottomNav customerId={customerId} totpSecret={totpSecret} />
    </div>
  );
}
