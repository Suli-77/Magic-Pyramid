import { createElement, useState, useMemo } from 'react';
import htm from 'htm';
import html2canvas from 'html2canvas';
import PlayerSlot from './PlayerSlot.js';

const html = htm.bind(createElement);

export default function Pyramid({ players, onSelectPlayer }) {
  const [tierCount, setTierCount] = useState(4);
  const [selections, setSelections] = useState({});
  const [isStarted, setIsStarted] = useState(false);

  const handleTierChange = (e) => {
    const val = parseInt(e.target.value, 10);
    if (val > 0 && val <= 12) setTierCount(val);
  };

  const handleStart = () => {
    setIsStarted(true);
  };

  const handleReset = () => {
    if (confirm("Clear all players?")) {
      setSelections({});
    }
  };

  const handleBackToSetup = () => {
    if (confirm("Go back? This will clear your current pyramid.")) {
      setIsStarted(false);
      setSelections({});
    }
  };

  const handleSlotSelection = (row, col, playerId) => {
    setSelections(prev => ({
      ...prev,
      [`${row}-${col}`]: { id: playerId, status: 'neutral' }
    }));
  };

  const handleStatusChange = (row, col, newStatus) => {
    setSelections(prev => {
      const slot = prev[`${row}-${col}`];
      if (!slot) return prev;
      return {
        ...prev,
        [`${row}-${col}`]: { ...slot, status: newStatus }
      };
    });
  };

  const handleSlotClick = (row, col) => {
    onSelectPlayer(row, col, (playerId) => handleSlotSelection(row, col, playerId));
  };

  const handleExport = (format = 'png') => {
    const element = document.getElementById('pyramid-export-target');
    if (!element) return;

    html2canvas(element, {
      backgroundColor: null,
      scale: 2,
      useCORS: true,
      allowTaint: false,
      logging: true
    }).then(canvas => {
      const link = document.createElement('a');
      link.download = `nba-pyramid.${format}`;
      // html2canvas usually output png by default for toDataURL no-arg, 
      // but we can specify mime type.
      link.href = canvas.toDataURL(format === 'jpeg' ? 'image/jpeg' : 'image/png');
      link.click();
    });
  };

  // Generate rows
  const rows = useMemo(() => {
    let r = [];
    for (let i = 0; i < tierCount; i++) {
      r.push(i + 1);
    }
    return r;
  }, [tierCount]);

  if (!isStarted) {
    return html`
        <div className="setup-container">
            <div className="setup-card">
                <h2>Create Your Pyramid</h2>
                <p>Select the number of tiers to begin.</p>
                
                <div className="setup-controls">
                    <label>
                        Number of Tiers:
                        <input 
                            type="number" 
                            value=${tierCount} 
                            onChange=${handleTierChange} 
                            min="1" 
                            max="12" 
                            className="tier-input large"
                        />
                    </label>
                </div>
                
                <button className="btn start-btn" onClick=${handleStart}>START BUILDING →</button>
            </div>
        </div>
      `;
  }

  return html`
    <div className="pyramid-container">
      <div className="controls">
        <button className="btn back-btn" onClick=${handleBackToSetup}>← Back</button>
        <span className="tier-display">Tiers: ${tierCount}</span>
        <button className="btn reset-btn" onClick=${handleReset}>Clear All</button>
        <button className="btn export-btn" onClick=${() => handleExport('png')}>Export PNG</button>
        <button className="btn export-btn" style=${{ background: '#6c5ce7', marginLeft: '10px' }} onClick=${() => handleExport('jpeg')}>Export JPEG</button>
      </div>

      <div className="pyramid-stage" id="pyramid-export-target">
        ${rows.map((slotCount, rowIndex) => html`
          <div className="pyramid-row" key=${rowIndex}>
            ${Array.from({ length: slotCount }).map((_, colIndex) => {
    const selectionData = selections[`${rowIndex}-${colIndex}`];
    let player = null;
    if (selectionData) {
      const found = players.find(p => p.id === selectionData.id);
      if (found) {
        player = {
          ...found,
          status: selectionData.status,
          onStatusChange: (s) => handleStatusChange(rowIndex, colIndex, s)
        };
      }
    }

    return html`
                 <${PlayerSlot} 
                    key=${colIndex}
                    player=${player}
                    onClick=${() => handleSlotClick(rowIndex, colIndex)}
                 />
               `;
  })}
          </div>
        `)}
      </div>
    </div>
  `;
}
