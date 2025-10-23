import { useState } from 'react';
import { DollarSign, Loader2 } from 'lucide-react';
import { api } from '../../services/api';

export default function CostAnalysis() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [costData, setCostData] = useState<any>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setLoading(true);
    setError('');
    try {
      const response = await api.queryCosts({
        startDate,
        endDate,
        granularity: 'MONTHLY',
        groupBy: 'SERVICE',
      });
      setCostData(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to query costs');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-gray-800 rounded-lg shadow-xl p-6">
        <h2 className="text-2xl font-bold mb-6 text-blue-400">Cost Analysis</h2>
        
        <form onSubmit={handleQuery} className="mb-6">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex items-center"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
            ) : (
              <DollarSign className="w-5 h-5 mr-2" />
            )}
            Query Costs
          </button>
        </form>

        {error && (
          <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {costData && (
          <div className="bg-gray-700 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4 text-gray-200">Cost Data:</h3>
            <pre className="bg-gray-900 p-4 rounded overflow-x-auto text-sm text-gray-300">
              {JSON.stringify(costData, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
