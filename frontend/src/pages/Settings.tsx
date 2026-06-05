export default function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your profile and preferences</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Profile</h2>
        <div className="text-center py-8">
          <span className="text-4xl">⚙️</span>
          <p className="text-gray-500 mt-3">
            Profile settings and billing will be available once the backend API is connected.
          </p>
        </div>
      </div>
    </div>
  );
}