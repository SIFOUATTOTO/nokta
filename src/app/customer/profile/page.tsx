export default function CustomerProfilePage() {
  return (
    <div className="flex flex-col gap-6 p-6 pt-12 pb-24 h-full min-h-[calc(100vh-80px)]">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white mb-2">My Profile</h1>
        <p className="text-slate-400">Manage your account and preferences.</p>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <p className="text-slate-500">Profile settings coming soon...</p>
      </div>
    </div>
  );
}
