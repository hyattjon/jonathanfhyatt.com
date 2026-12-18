import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import '../App.css';
import './WritingSample.css';
import WritingSamplePage from './WritingSamplePage.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WritingSamplePage />
  </StrictMode>,
);
