import React from 'react';
import ReactDOM from 'react-dom/client';
import { Sidebar } from '@/components/Sidebar';
import '@/styles/index.css';

// Create a container for our React app
const initExtension = () => {
  // Check if we're on a PR page
  const isPRPage = /^\/[^\/]+\/[^\/]+\/pull\/\d+/.test(window.location.pathname);
  if (!isPRPage) return;

  // Check if already initialized
  if (document.getElementById('pr-review-accelerator-root')) return;

  // Create root container
  const rootContainer = document.createElement('div');
  rootContainer.id = 'pr-review-accelerator-root';
  document.body.appendChild(rootContainer);

  // Create floating button
  const button = document.createElement('button');
  button.id = 'pr-review-accelerator-button';
  button.innerHTML = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
      <circle cx="9" cy="7" r="4"></circle>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
    </svg>
  `;
  button.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: linear-gradient(135deg, #58a6ff 0%, #1f6feb 100%);
    color: white;
    border: none;
    box-shadow: 0 4px 12px rgba(88, 166, 255, 0.4);
    cursor: pointer;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;
  `;

  button.onmouseenter = () => {
    button.style.transform = 'scale(1.1)';
    button.style.boxShadow = '0 6px 16px rgba(88, 166, 255, 0.6)';
  };

  button.onmouseleave = () => {
    button.style.transform = 'scale(1)';
    button.style.boxShadow = '0 4px 12px rgba(88, 166, 255, 0.4)';
  };

  document.body.appendChild(button);

  // Create app wrapper component
  const App = () => {
    const [isOpen, setIsOpen] = React.useState(false);

    React.useEffect(() => {
      const handleButtonClick = () => setIsOpen(true);
      button.addEventListener('click', handleButtonClick);

      return () => {
        button.removeEventListener('click', handleButtonClick);
      };
    }, []);

    return <Sidebar isOpen={isOpen} onClose={() => setIsOpen(false)} />;
  };

  // Render React app
  const root = ReactDOM.createRoot(rootContainer);
  root.render(<App />);
};

// Initialize on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initExtension);
} else {
  initExtension();
}

// Re-initialize on navigation (GitHub is a SPA)
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    // Wait for page to settle
    setTimeout(initExtension, 1000);
  }
}).observe(document, { subtree: true, childList: true });
