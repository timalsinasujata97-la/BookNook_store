// main.jsx: the starting point of the React website.
// It loads the stylesheet and draws <App /> inside <div id="root"> from index.html.
import { createRoot } from 'react-dom/client';
import './style.css';
import { App } from './App';

createRoot(document.getElementById('root')).render(<App />);
