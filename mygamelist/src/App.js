import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Home from './components/Home';
import { images } from './components/Data'; // Assure-toi que Data.js existe et contient les images

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Home images={images} />} />
          {/* Ajoute d'autres routes ici si nécessaire */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;
