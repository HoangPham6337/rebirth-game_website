import React, { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Home from './components/Home';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import ChangePasswordPage from './components/ChangePasswordPage';
import AboutPage from './components/about';
import TermsPage from './components/terms';
import PrivacyPage from './components/privacy';
import TopGames from './components/TopGames';
import RankingsPage from './components/RankingsPage'; // Page intermédiaire pour les classements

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
          {/* Page d'accueil */}
          <Route path="/" element={<Home />} />
          
          {/* Page des classements */}
          <Route path="/classement" element={<RankingsPage />} />

          {/* Page des jeux pour un classement spécifique */}
          <Route path="/classement/:genre" element={<TopGames />} />

          {/* Authentification */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/change-password" element={<ChangePasswordPage />} />

          {/* Pages légales et d'information */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
