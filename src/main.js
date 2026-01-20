import { createElement, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import htm from 'htm';
import Pyramid from './components/Pyramid.js';
import PlayerSelectorModal from './components/PlayerSelectorModal.js';

const html = htm.bind(createElement);

function App() {
    const [loading, setLoading] = useState(true);
    const [players, setPlayers] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [activeSlotCallback, setActiveSlotCallback] = useState(null);

    useEffect(() => {
        fetch('./public/players.json')
            .then(res => {
                if (!res.ok) throw new Error("Failed to load players");
                return res.json();
            })
            .then(data => {
                setPlayers(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const handleSelectPlayer = (row, col, callback) => {
        // When a slot is clicked, we store the callback (which updates the specific slot)
        // and open the modal.
        setActiveSlotCallback(() => (playerId) => {
            callback(playerId); // Execute the slot's update function
            setModalOpen(false); // Close modal
        });
        setModalOpen(true);
    };

    return html`
    <div className="app-container">
      <h1>NBA Pyramid</h1>
      ${loading
            ? html`<p>Loading players...</p>`
            : html`
           <${Pyramid} players=${players} onSelectPlayer=${handleSelectPlayer} />
           
           ${modalOpen && html`
             <${PlayerSelectorModal} 
                players=${players} 
                onClose=${() => setModalOpen(false)}
                onSelect=${activeSlotCallback}
             />
           `}
          `
        }
    </div>
  `;
}

const root = createRoot(document.getElementById('root'));
root.render(html`<${App} />`);
