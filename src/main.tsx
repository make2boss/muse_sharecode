import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {cleanRefreshQueryParam} from './utils/versionCheck.ts';

cleanRefreshQueryParam();

createRoot(document.getElementById('root')!).render(<App />);
