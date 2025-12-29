import React from 'react';
import ReactDOM from 'react-dom/client';
import StarterKitDemo from './StarterKitDemo';
import './style/index.scss';

// Import Motif components and CSS
import '@ey-xd/motif-components/dist/build/motif-components.esm.js';
import '@ey-xd/motif-components/dist/build/motif-components.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StarterKitDemo />
  </React.StrictMode>
);
