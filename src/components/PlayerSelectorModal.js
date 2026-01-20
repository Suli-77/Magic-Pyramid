import { createElement, useState, useMemo } from 'react';
import htm from 'htm';

const html = htm.bind(createElement);

export default function PlayerSelectorModal({ players, onClose, onSelect }) {
    const [search, setSearch] = useState('');

    // Filter players
    const filteredPlayers = useMemo(() => {
        if (!search) return players;
        const lower = search.toLowerCase();
        return players.filter(p =>
            p.firstName.toLowerCase().includes(lower) ||
            p.lastName.toLowerCase().includes(lower)
        );
    }, [players, search]);

    return html`
    <div className="modal-overlay" onClick=${onClose}>
      <div className="modal-content" onClick=${e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Select Player</h2>
          <button className="close-btn" onClick=${onClose}>×</button>
        </div>
        
        <input 
          type="text" 
          className="search-input" 
          placeholder="Search by name..." 
          value=${search}
          autoFocus
          onChange=${e => setSearch(e.target.value)}
        />
        
        <div className="player-list">
          ${filteredPlayers.slice(0, 100).map(player => html`
            <div className="player-list-item" onClick=${() => onSelect(player.id)}>
              <img src=${player.headshotUrl} loading="lazy" alt=${player.lastName} />
              <div className="player-info">
                 <span className="p-name">${player.firstName} ${player.lastName}</span>
                 <span className="p-team">${player.team}</span>
              </div>
            </div>
          `)}
          ${filteredPlayers.length > 100 && html`<div className="more-results">...and more</div>`}
        </div>
      </div>
    </div>
  `;
}
