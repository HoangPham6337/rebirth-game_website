import React, { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Home from './components/Home';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import ChangePasswordPage from './components/ChangePasswordPage';
import AboutPage from './components/about';
import TermsPage from './components/terms';
import PrivacyPage from './components/privacy';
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
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/change-password" element={<ChangePasswordPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/en" element={<HomeEN />} /> {}
          {/* Ajoutez d'autres routes ici si nécessaire */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;
