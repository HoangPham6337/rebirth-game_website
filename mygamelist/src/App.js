import React, { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Home from './components/Home';
import HomeEN from './components/en/HomeEN';

function App() {
  useEffect(() => {
    // Empêche la fenêtre d'être redimensionnée sous 375px
    const enforceMinWidth = () => {
      if (window.innerWidth < 375) {
        document.body.style.minWidth = '375px';
      } else {
        document.body.style.minWidth = '';
      }
    };

    enforceMinWidth(); // Vérification initiale
    window.addEventListener('resize', enforceMinWidth);

    return () => {
      window.removeEventListener('resize', enforceMinWidth);
    };
  }, []);

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Home />} /> {/* Suppression de la prop images */}
          <Route path="/en" element={<HomeEN />} /> {}
          {/* Ajoutez d'autres routes ici si nécessaire */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;
