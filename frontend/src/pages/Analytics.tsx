export default function Analytics() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 mt-1">Track your outreach performance and pipeline metrics</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-12 shadow-sm">
        <div className="text-center">
          <span className="text-5xl">📈</span>
          <h2 className="text-xl font-semibold text-gray-900 mt-4">Analytics Coming Soon</h2>
          <p className="text-gray-500 mt-2 max-w-md mx-auto">
            Charts and KPIs will be rendered here once the backend API is connected.
            Recharts is ready for: connection trends, acceptance rates, reply rates,
            meetings funnel, and status distribution.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 max-w-2xl mx-auto">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">—</p>
              <p className="text-xs text-gray-500 mt-1">Connections Sent</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">—</p>
              <p className="text-xs text-gray-500 mt-1">Acceptance Rate</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">—</p>
              <p className="text-xs text-gray-500 mt-1">Reply Rate</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">—</p>
              <p className="text-xs text-gray-500 mt-1">Meetings Booked</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}