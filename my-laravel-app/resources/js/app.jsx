import './bootstrap';
import React from 'react';
import { createRoot } from 'react-dom/client';
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from './components/App';
import { AuthProvider } from './contexts/AuthContext';

const container = document.getElementById('app');
if (container) {
  createRoot(container).render(
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  );
}
