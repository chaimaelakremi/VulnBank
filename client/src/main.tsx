import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CustomCursor, SmoothScroll } from './components/motion';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <SmoothScroll>
          <div className="app-bg">
            <App />
          </div>
          <CustomCursor />
        </SmoothScroll>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
