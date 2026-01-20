import { createElement } from 'react';
import htm from 'htm';

const html = htm.bind(createElement);

export default function PlayerSlot({ player, onClick, placeholder = "Select Player" }) {
  // Movement status handling
  const handleStatusClick = (e, newStatus) => {
    e.stopPropagation(); // Prevent opening modal
    if (player && player.onStatusChange) {
      player.onStatusChange(newStatus);
    }
  };

  const status = player?.status || 'neutral';

  // Overlay classes based on status
  const overlayClass = status === 'up' ? 'overlay-green'
    : status === 'down' ? 'overlay-red'
      : 'overlay-gray';

  return html`
    <div className="player-slot ${player ? 'filled' : 'empty'}" onClick=${onClick}>
      ${player
      ? html`
            <div className="slot-content">
              <div 
                className="player-image" 
                style=${{ backgroundImage: `url(${player.headshotUrl})` }}
              ></div>
              <div className="player-name ${overlayClass}">${player.lastName}</div>

              <!-- Mini Menu Controls -->
              <div className="status-controls">
                <button 
                  className="status-btn up" 
                  title="Moved Up"
                  onClick=${(e) => handleStatusClick(e, 'up')}
                >↑</button>
                <button 
                  className="status-btn neutral" 
                  title="Neutral"
                  onClick=${(e) => handleStatusClick(e, 'neutral')}
                >•</button>
                <button 
                  className="status-btn down" 
                  title="Moved Down"
                  onClick=${(e) => handleStatusClick(e, 'down')}
                >↓</button>
              </div>
            </div>
          `
      : html`
            <div className="slot-placeholder">
              <span>+</span>
            </div>
          `
    }
    </div>
  `;
}
