import React, { useEffect, useState } from 'react';
import { GitFork, AlertCircle, RefreshCw, Layers, ZoomIn, ZoomOut, Info, ShieldAlert } from 'lucide-react';
import api from '../utils/api';

interface GraphNode {
  id: string;
  label: string;
  type: string; // CASE, SUSPECT, TELEGRAM, INSTAGRAM, WHATSAPP, PHONE, EMAIL, WALLET, EVIDENCE
  x: number;
  y: number;
  rawData?: any;
}

interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  weight: number;
  description: string;
}

const NetworkGraph: React.FC = () => {
  const [cases, setCases] = useState<any[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  
  // Graph state
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch all cases to populate selector
  useEffect(() => {
    api.get('/cases')
      .then(res => {
        setCases(res.data);
        if (res.data.length > 0) {
          setSelectedCaseId(res.data[0].caseId);
        }
      })
      .catch(() => setError('Failed to retrieve case directories.'));
  }, []);

  // Fetch connections and build graph layout whenever selectedCaseId changes
  useEffect(() => {
    if (!selectedCaseId) return;
    
    const fetchConnections = async () => {
      setLoading(true);
      setError('');
      setSelectedNode(null);
      try {
        const res = await api.get(`/connections/case/${selectedCaseId}`);
        const connections: any[] = res.data;
        
        // Assemble nodes and edges
        const nodeMap = new Map<string, { label: string; type: string }>();
        const edgeList: GraphEdge[] = [];
        
        // Always include the Case node at the center
        const caseRecord = cases.find(c => c.caseId === selectedCaseId);
        const caseLabel = caseRecord ? caseRecord.title : selectedCaseId;
        const caseNodeId = "case_" + (caseRecord?.id || 1);
        nodeMap.set(caseNodeId, { label: caseLabel, type: 'CASE' });

        connections.forEach((conn) => {
          // Add source node
          nodeMap.set(conn.sourceId, { 
            label: conn.sourceId.replace('suspect_', 'Suspect: ').replace('profile_', ''),
            type: conn.sourceType 
          });
          // Add target node
          nodeMap.set(conn.targetId, { 
            label: conn.targetId.replace('suspect_', 'Suspect: ').replace('profile_', ''),
            type: conn.targetType 
          });
          // Add edge
          edgeList.push({
            id: String(conn.id),
            source: conn.sourceId,
            target: conn.targetId,
            type: conn.connectionType,
            weight: conn.weight,
            description: conn.description
          });
        });

        // Compute SVG positions (layered/concentric structure)
        const width = 600;
        const height = 400;
        const centerX = width / 2;
        const centerY = height / 2;
        
        const nodeArray: GraphNode[] = [];
        const suspectNodes: string[] = [];
        const leafNodes: string[] = [];

        nodeMap.forEach((meta, id) => {
          if (meta.type === 'CASE') {
            // Case is at the absolute center
          } else if (meta.type === 'SUSPECT') {
            suspectNodes.push(id);
          } else {
            leafNodes.push(id);
          }
        });

        // Add Case Node
        nodeArray.push({
          id: caseNodeId,
          label: caseLabel,
          type: 'CASE',
          x: centerX,
          y: centerY
        });

        // Layout Suspects on Ring 1 (radius 100)
        suspectNodes.forEach((id, index) => {
          const angle = (index / suspectNodes.length) * 2 * Math.PI;
          const radius = 95;
          nodeArray.push({
            id,
            label: nodeMap.get(id)?.label || id,
            type: 'SUSPECT',
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
          });
        });

        // Layout Leaf nodes (Wallets, Telegrams, Phones, etc.) on Outer Ring 2 (radius 190)
        leafNodes.forEach((id, index) => {
          const angle = (index / leafNodes.length) * 2 * Math.PI;
          const radius = 180;
          const meta = nodeMap.get(id);
          
          nodeArray.push({
            id,
            label: meta?.label || id,
            type: meta?.type || 'TELEGRAM',
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
          });
        });

        setNodes(nodeArray);
        setEdges(edgeList);

      } catch (err) {
        setError('Error calculating graph relationships.');
      } finally {
        setLoading(false);
      }
    };

    fetchConnections();
  }, [selectedCaseId, cases]);

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'CASE': return '#2563EB'; // Blue
      case 'SUSPECT': return '#EF4444'; // Red
      case 'TELEGRAM': return '#0EA5E9'; // Light blue
      case 'INSTAGRAM': return '#EC4899'; // Pink
      case 'WHATSAPP': return '#10B981'; // Emerald
      case 'WALLET': return '#F59E0B'; // Amber
      case 'PHONE': return '#8B5CF6'; // Purple
      case 'EMAIL': return '#14B8A6'; // Teal
      default: return '#94A3B8';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Graph Panel (glowing SVG) */}
      <div className="bg-card p-6 rounded-xl border border-slate-800 lg:col-span-3 flex flex-col min-h-[500px]">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-slate-800 pb-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <GitFork className="w-5 h-5 text-primary" /> Connection Link Graph
          </h3>
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <select
              value={selectedCaseId}
              onChange={(e) => setSelectedCaseId(e.target.value)}
              className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-xs focus:outline-none focus:border-primary w-full sm:w-48"
            >
              <option value="">Select Case</option>
              {cases.map((c) => (
                <option key={c.id} value={c.caseId}>{c.caseId} - {c.title}</option>
              ))}
            </select>
            <button 
              onClick={() => setSelectedCaseId(selectedCaseId)} 
              className="p-1.5 bg-slate-850 hover:bg-slate-700 text-textLight border border-slate-750 rounded transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-danger/10 border border-danger/35 rounded-lg flex items-center gap-2 text-xs text-red-400">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex-1 flex items-center justify-center text-textMuted font-mono">
            <RefreshCw className="w-8 h-8 animate-spin text-primary mr-3" />
            Calculating threat associations...
          </div>
        ) : nodes.length === 0 ? (
          <div className="flex-1 flex flex-col justify-center items-center gap-3 text-textMuted py-12 text-center">
            <GitFork className="w-12 h-12 text-slate-800" />
            <h4 className="text-sm font-bold text-white">No Link data found</h4>
            <p className="text-xs max-w-sm">No connections are registered. Add suspects and upload evidence files to automatically compile connection nodes.</p>
          </div>
        ) : (
          <div className="flex-1 bg-slate-950/40 rounded-lg border border-slate-850 relative overflow-hidden flex justify-center items-center">
            {/* Legend Overlay */}
            <div className="absolute top-4 left-4 p-3 bg-slate-900/90 rounded border border-slate-800 text-[10px] space-y-1.5 z-10 hidden sm:block">
              <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" /> Case Directory</div>
              <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" /> Suspect Profile</div>
              <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#0EA5E9]" /> Telegram</div>
              <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" /> BTC Wallet</div>
              <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#8B5CF6]" /> Phone Link</div>
            </div>

            {/* Glowing SVG Render */}
            <svg 
              viewBox="0 0 600 400" 
              className="w-full h-auto max-h-[500px]"
            >
              <defs>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Draw Edges */}
              {edges.map((edge) => {
                const sourceNode = nodes.find(n => n.id === edge.source);
                const targetNode = nodes.find(n => n.id === edge.target);
                if (!sourceNode || !targetNode) return null;
                return (
                  <line
                    key={edge.id}
                    x1={sourceNode.x}
                    y1={sourceNode.y}
                    x2={targetNode.x}
                    y2={targetNode.y}
                    stroke="#334155"
                    strokeWidth={edge.weight === 3 ? 2 : 1.2}
                    strokeDasharray={edge.weight === 1 ? "4,4" : undefined}
                    className="hover:stroke-primary transition-colors cursor-pointer"
                  >
                    <title>{edge.description}</title>
                  </line>
                );
              })}

              {/* Draw Nodes */}
              {nodes.map((node) => (
                <g 
                  key={node.id} 
                  transform={`translate(${node.x}, ${node.y})`}
                  className="cursor-pointer group"
                  onClick={() => setSelectedNode(node)}
                >
                  <circle
                    r={node.type === 'CASE' ? 14 : (node.type === 'SUSPECT' ? 11 : 8.5)}
                    fill={getNodeColor(node.type)}
                    filter={selectedNode?.id === node.id ? "url(#glow)" : undefined}
                    stroke="#0F172A"
                    strokeWidth={1.5}
                    className="transition-all duration-300 group-hover:scale-125"
                  />
                  <text
                    y={node.type === 'CASE' ? -18 : -14}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize={node.type === 'CASE' ? 9.5 : 8.5}
                    fontWeight={node.type === 'CASE' || node.type === 'SUSPECT' ? 'bold' : 'normal'}
                    className="pointer-events-none drop-shadow-md select-none font-mono"
                  >
                    {node.label.length > 18 ? node.label.substring(0, 16) + '..' : node.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        )}
      </div>

      {/* Node Details Sidebar Panel */}
      <div className="bg-card p-6 rounded-xl border border-slate-800 lg:col-span-1 min-h-[300px] flex flex-col">
        {selectedNode ? (
          <div className="space-y-6 flex-1 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="border-b border-slate-800 pb-3">
                <span className="text-[10px] text-textMuted uppercase font-bold block">Node Classification</span>
                <div className="flex items-center gap-2 mt-1">
                  <span 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: getNodeColor(selectedNode.type) }} 
                  />
                  <h4 className="font-bold text-white text-sm font-mono uppercase">{selectedNode.type}</h4>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-textMuted uppercase font-bold block mb-1">Node Title / Hash</span>
                <p className="text-white text-sm font-medium break-all bg-slate-950/40 p-3 rounded border border-slate-850 font-mono">
                  {selectedNode.label}
                </p>
              </div>

              {/* Mapped Relationships inside list */}
              <div>
                <span className="text-[10px] text-textMuted uppercase font-bold block mb-2">Connected Links</span>
                <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                  {edges
                    .filter(e => e.source === selectedNode.id || e.target === selectedNode.id)
                    .map(e => (
                      <div key={e.id} className="p-2.5 bg-slate-950/20 border border-slate-850 rounded text-[11px] leading-normal text-textMuted">
                        <p className="font-semibold text-white uppercase text-[9px] mb-0.5">{e.type.replace('_', ' ')}</p>
                        <p>{e.description}</p>
                      </div>
                    ))}
                  {edges.filter(e => e.source === selectedNode.id || e.target === selectedNode.id).length === 0 && (
                    <p className="text-[11px] text-textMuted italic">No edges registered.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom info disclaimer */}
            <div className="p-3.5 bg-slate-950/20 rounded border border-slate-850 flex gap-2.5 text-[10px] text-textMuted">
              <Info className="w-4 h-4 shrink-0 text-primary mt-0.5" />
              <span>Concentric graph layout arranges case files at center, suspects on layer 1, and phone/wallet nodes on outer layer.</span>
            </div>

          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-center items-center gap-2 text-textMuted text-center py-12">
            <Layers className="w-12 h-12 text-slate-800" />
            <h4 className="text-sm font-bold text-white">Inspector Panel</h4>
            <p className="text-xs">Click on any node in the SVG link graph to inspect intelligence logs, relations, and OSINT handles.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NetworkGraph;
