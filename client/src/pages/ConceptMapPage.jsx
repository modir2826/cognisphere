import React, { useEffect, useState, useContext } from 'react';
import { ConceptGraph } from '../components/ConceptMap/ConceptGraph';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export const ConceptMapPage = () => {
  const [graphData, setGraphData] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [prereqs, setPrereqs] = useState([]);
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchGraph = async () => {
      try {
        const res = await api.get('/conceptmap');
        setGraphData(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchGraph();
  }, []);

  const handleNodeSelect = async (node) => {
    setSelectedNode(node);
    try {
      const res = await api.get(`/conceptmap/prerequisites/${node.id}`);
      setPrereqs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePractice = async () => {
    if (!selectedNode) return;
    try {
      // Create session for the topic of the node
      const res = await api.post('/session/start', { topic: selectedNode.topic });
      const sessionId = res.data.sessionId;
      navigate(`/quiz?topic=${encodeURIComponent(selectedNode.topic)}&sessionId=${sessionId}`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        
        <div className="flex-1 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Concept Dependency Map</h1>
          {graphData ? (
            <ConceptGraph graphData={graphData} onNodeSelect={handleNodeSelect} />
          ) : (
            <div className="h-[520px] flex items-center justify-center text-gray-400 animate-pulse">
              Loading knowledge graph...
            </div>
          )}
        </div>

        <div className="w-full lg:w-80 space-y-6">
          {selectedNode ? (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-indigo-100">
              <h2 className="text-xl font-bold text-gray-900 mb-2">{selectedNode.label}</h2>
              <div className="flex items-center space-x-2 mb-4">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${selectedNode.mastered ? 'bg-green-100 text-green-800' : selectedNode.attempted ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-800'}`}>
                  {selectedNode.mastered ? 'Mastered' : selectedNode.attempted ? 'In Progress' : 'Not Started'}
                </span>
                <span className="text-sm text-gray-500">{selectedNode.topic}</span>
              </div>
              
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Prerequisites:</h3>
                {prereqs.length > 0 ? (
                  <ul className="space-y-2">
                    {prereqs.map(p => (
                      <li key={p.id} className="text-sm flex items-center text-gray-600">
                        {p.mastered ? '✅' : '⏳'} <span className="ml-2">{p.label}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500 italic">None required</p>
                )}
              </div>

              <div className="space-y-3">
                <button
                  onClick={handlePractice}
                  className="w-full py-2 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium shadow-sm"
                >
                  Practice this concept →
                </button>
                <button
                  onClick={() => {
                    // Pre-fill mentor chat (simulated by triggering a state or event, but for now we just log since mentor is global)
                    alert('Open Mentor Chat using bubble at bottom right!');
                  }}
                  className="w-full py-2 px-4 bg-white border border-indigo-200 text-indigo-700 rounded-lg hover:bg-indigo-50 transition-colors text-sm font-medium"
                >
                  Ask Cogni about this →
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full flex flex-col items-center justify-center text-center text-gray-500">
              <span className="text-3xl mb-4">🖱️</span>
              <p>Select a concept node to view its prerequisites and actions.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
