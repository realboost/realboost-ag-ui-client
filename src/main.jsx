import React, { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import { Auth0ProviderWithHistory } from './auth/Auth0ProviderWithHistory';
import { AppMantineFinal } from './AppMantineFinal';
import '@mantine/core/styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Auth0ProviderWithHistory>
      <AppMantineFinal />
    </Auth0ProviderWithHistory>
  </StrictMode>
);
