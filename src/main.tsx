import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { createRouter } from './app/router';
import { startI18n } from './shared/i18n/i18n';
import { startTheme } from './shared/theme/theme';
import './shared/theme/index.css';

const container = document.getElementById('root');
if (!container) throw new Error('The page has no #root element.');

startTheme();
await startI18n();

createRoot(container).render(
  <StrictMode>
    <RouterProvider router={createRouter()} />
  </StrictMode>,
);
