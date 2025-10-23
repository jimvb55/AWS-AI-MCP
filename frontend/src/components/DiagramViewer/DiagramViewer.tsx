import { useState } from 'react';
import { Image, Loader2 } from 'lucide-react';
import { api } from '../../services/api';

export default function DiagramViewer() {
  const [description, setDescription] = useState('');
  const [diagramUrl, setDiagramUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setLoading(true);
    setError('');
    try {
      const response = await api.generateDiagram(description);
      if (response.success && response.diagramUrl) {
        setDiagramUrl(response.diagramUrl);
      } else {
        setError('Failed to generate diagram');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate diagram');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-gray-800 rounded-lg shadow-xl p-6">
        <h2 className="text-2xl font-bold mb-6 text-blue-400">AWS Architecture Diagrams</h2>
        
        <form onSubmit={handleGenerate} className="mb-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Diagram Description (Python code using diagrams package)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter diagram code using Python diagrams package syntax..."
              className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-32"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex items-center"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
            ) : (
              <Image className="w-5 h-5 mr-2" />
            )}
            Generate Diagram
          </button>
        </form>

        {error && (
          <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {diagramUrl && (
          <div className="bg-gray-700 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4 text-gray-200">Generated Diagram:</h3>
            <div className="bg-white p-4 rounded">
              <img src={diagramUrl} alt="Generated diagram" className="max-w-full h-auto" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
