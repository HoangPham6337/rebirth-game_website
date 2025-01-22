import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./RankingsPage.css"; // Importation du fichier CSS

const RankingsPage = () => {
  const navigate = useNavigate();

  const rankings = [
    "Plateforme",
    "Aventure",
    "Tir",
    "Casse-tête",
    "Indépendant",
    "Jeu de rôle (RPG)",
    "Hack and slash / Beat 'em up",
    "Stratégie",
    "Stratégie au tour par tour (TBS)",
    "Simulateur",
  ];

  return (
    <div className="rankings-page">
      {/* Bouton Retour */}
      <button className="back-button" onClick={() => navigate(-1)}>
        Retour
      </button>

      <h1 className="rankings-title">Classements des jeux</h1>

      {/* Grille des classements */}
      <div className="rankings-grid">
        {rankings.map((ranking, index) => (
          <div key={index} className="ranking-item">
            <Link to={`/classement/${encodeURIComponent(ranking)}`} className="ranking-link">
              Les meilleurs jeux du genre <span className="ranking-genre">{ranking}</span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RankingsPage;
