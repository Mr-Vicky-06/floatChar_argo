import './style.css';
import { SceneManager } from './SceneManager';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize 3D Background
  const container = document.getElementById('webgl-container');
  let sceneManager: SceneManager | null = null;
  
  if (container) {
    // Only init if the container exists
    sceneManager = new SceneManager(container);
  }

  // --- UI Chat Logic ---
  const chatInput = document.getElementById('chat-input') as HTMLInputElement | null;
  const sendBtn = document.getElementById('send-btn') as HTMLButtonElement | null;
  const messagesContainer = document.getElementById('chat-messages');

  const addMessage = (message: string, type: 'user' | 'bot' | 'system') => {
    if (!messagesContainer) return;

    const msgElement = document.createElement('div');
    msgElement.className = `message ${type}-msg`;

    const contentElement = document.createElement('div');
    contentElement.className = 'msg-content';
    contentElement.textContent = message;

    msgElement.appendChild(contentElement);
    messagesContainer.appendChild(msgElement);
    
    // Scroll to bottom
    messagesContainer.scrollTo({
      top: messagesContainer.scrollHeight,
      behavior: 'smooth'
    });
  };

  const handleSend = () => {
    if (!chatInput || !chatInput.value.trim()) return;

    const userText = chatInput.value.trim();
    addMessage(userText, 'user');
    chatInput.value = '';
    
    // Trigger the orbital arc effect on the 3D globe and get the target float data
    let botResponse = "Affirmative. Transmitting data packet globally. Orbital arc plotted.";
    
    if (sceneManager) {
      const targetFloat = sceneManager.triggerArcInteraction();
      if (targetFloat) {
        botResponse = `Telemetry received from **Argo Float #${targetFloat.id}**.\n\n` +
                      `📍 **Location**: ${targetFloat.lat.toFixed(3)}°N, ${targetFloat.lng.toFixed(3)}°W\n` +
                      `🌡️ **Temp**: ${targetFloat.temp.toFixed(1)}°C\n` +
                      `🌊 **Salinity**: ${targetFloat.salinity.toFixed(1)} psu\n` +
                      `⏲️ **Update**: ${new Date(targetFloat.lastUpdate).toLocaleTimeString()}`;
      }
    }

    // Simulate AI thinking and replying
    setTimeout(() => {
      addMessage(botResponse, 'bot');
    }, 1000);
  };

  if (sendBtn) {
    sendBtn.addEventListener('click', handleSend);
  }

  if (chatInput) {
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        handleSend();
      }
    });
  }
});
