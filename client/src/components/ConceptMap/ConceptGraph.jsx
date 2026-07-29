import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { useNavigate } from 'react-router-dom';

export const ConceptGraph = ({ graphData, onNodeSelect }) => {
  const svgRef = useRef(null);
  const wrapperRef = useRef(null);
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState(false);

  // Filter nodes and edges based on selected topic
  const getFilteredData = useCallback(() => {
    if (!graphData || !graphData.nodes) return { nodes: [], edges: [] };
    
    let nodes = [...graphData.nodes];
    if (filter !== 'All') {
      nodes = nodes.filter(n => n.topic === filter);
    }
    
    const nodeIds = new Set(nodes.map(n => n.id));
    const edges = graphData.edges.filter(e => nodeIds.has(e.source.id || e.source) && nodeIds.has(e.target.id || e.target));
    
    // Create deep copies to avoid mutating props
    return {
      nodes: nodes.map(d => ({...d})),
      edges: edges.map(d => ({...d}))
    };
  }, [graphData, filter]);

  useEffect(() => {
    if (!graphData || !graphData.nodes || graphData.nodes.length === 0) return;

    try {
      const { nodes, edges } = getFilteredData();
      if (nodes.length === 0) return;

      const width = wrapperRef.current.clientWidth;
      const height = 520;

      // Clear previous
      d3.select(svgRef.current).selectAll('*').remove();

      const svg = d3.select(svgRef.current)
        .attr('width', width)
        .attr('height', height)
        .attr('viewBox', [0, 0, width, height]);

      // Add zoom
      const g = svg.append('g');
      svg.call(d3.zoom()
        .extent([[0, 0], [width, height]])
        .scaleExtent([0.5, 4])
        .on('zoom', (e) => g.attr('transform', e.transform)));

      // Define arrowhead marker
      svg.append('defs').append('marker')
        .attr('id', 'arrow')
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 28) // padding for node radius
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('fill', '#d1d5db')
        .attr('d', 'M0,-5L10,0L0,5');

      const simulation = d3.forceSimulation(nodes)
        .force('link', d3.forceLink(edges).id(d => d.id).distance(100))
        .force('charge', d3.forceManyBody().strength(-300))
        .force('center', d3.forceCenter(width / 2, height / 2))
        .force('collide', d3.forceCollide().radius(40));

      const link = g.append('g')
        .attr('stroke', '#d1d5db')
        .attr('stroke-width', 1.5)
        .selectAll('line')
        .data(edges)
        .join('line')
        .attr('marker-end', 'url(#arrow)');

      // Tooltip div
      const tooltip = d3.select(wrapperRef.current)
        .append('div')
        .style('opacity', 0)
        .attr('class', 'absolute bg-white border border-gray-200 p-2 shadow-lg rounded text-sm pointer-events-none z-10 transition-opacity duration-200');

      const node = g.append('g')
        .selectAll('g')
        .data(nodes)
        .join('g')
        .call(drag(simulation));

      node.append('circle')
        .attr('r', 22)
        .attr('fill', d => d.mastered ? '#10b981' : d.attempted ? '#f59e0b' : '#6b7280')
        .attr('stroke', '#fff')
        .attr('stroke-width', 2);

      node.append('text')
        .attr('dy', 35)
        .attr('text-anchor', 'middle')
        .text(d => d.label)
        .attr('class', 'text-xs font-medium fill-gray-700 pointer-events-none');

      node.on('mouseover', (event, d) => {
        tooltip.transition().duration(200).style('opacity', 1);
        tooltip.html(`
          <div class="font-bold">${d.label}</div>
          <div>Avg Score: ${d.avgScore ? d.avgScore.toFixed(1) + '%' : 'N/A'}</div>
          <div>Status: ${d.mastered ? 'Mastered' : d.attempted ? 'In Progress' : 'Not Started'}</div>
        `)
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 28) + 'px');
      })
      .on('mouseout', () => {
        tooltip.transition().duration(500).style('opacity', 0);
      })
      .on('click', (event, d) => {
        // Highlight logic
        node.selectAll('circle').attr('stroke', '#fff').attr('stroke-width', 2);
        d3.select(event.currentTarget).select('circle').attr('stroke', '#3b82f6').attr('stroke-width', 4);
        
        onNodeSelect(d);
      });

      simulation.on('tick', () => {
        link
          .attr('x1', d => d.source.x)
          .attr('y1', d => d.source.y)
          .attr('x2', d => d.target.x)
          .attr('y2', d => d.target.y);

        node.attr('transform', d => `translate(${d.x},${d.y})`);
      });

      function drag(simulation) {
        function dragstarted(event) {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          event.subject.fx = event.subject.x;
          event.subject.fy = event.subject.y;
        }
        function dragged(event) {
          event.subject.fx = event.x;
          event.subject.fy = event.y;
        }
        function dragended(event) {
          if (!event.active) simulation.alphaTarget(0);
          event.subject.fx = null;
          event.subject.fy = null;
        }
        return d3.drag()
          .on('start', dragstarted)
          .on('drag', dragged)
          .on('end', dragended);
      }

      setError(false);
    } catch (err) {
      console.error('D3 Rendering error:', err);
      setError(true);
    }

    return () => {
      d3.select(svgRef.current).selectAll('*').remove();
      d3.select(wrapperRef.current).selectAll('div.absolute').remove();
    };
  }, [getFilteredData, onNodeSelect]);

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl">
        <h3 className="text-red-800 font-bold mb-4">Fallback Concept List</h3>
        <ul className="list-disc pl-5">
          {graphData?.nodes.map(n => <li key={n.id} className="text-red-700">{n.label} ({n.topic})</li>)}
        </ul>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center">
      <div className="flex space-x-2 mb-4">
        {['All', 'Data Structures', 'DBMS', 'Operating Systems'].map(t => (
          <button 
            key={t}
            onClick={() => setFilter(t)}
            className={`px-3 py-1 text-sm rounded-full ${filter === t ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            {t}
          </button>
        ))}
      </div>
      <div ref={wrapperRef} className="w-full h-[520px] border border-gray-200 bg-gray-50 rounded-xl relative overflow-hidden">
        <svg ref={svgRef}></svg>
      </div>
      <div className="flex space-x-6 mt-4 text-sm text-gray-600">
        <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-green-500 mr-2"></span> Mastered</div>
        <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-amber-500 mr-2"></span> In Progress</div>
        <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-gray-500 mr-2"></span> Not Started</div>
      </div>
    </div>
  );
};
