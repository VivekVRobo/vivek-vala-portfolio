import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { RouterProvider } from './router';
import '@fontsource-variable/manrope';
import '@fontsource-variable/dm-sans';
import './styles/global.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider><App /></RouterProvider>
  </React.StrictMode>,
);

