import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./RankingsPage.css"; // Importation du fichier CSS

const RankingsPage = () => {
  const navigate = useNavigate();

  const rankings = [
    "Platform",
    "Adventure",
    "Indie",
    "Hack and slash/Beat 'em up",
    "Arcade",
    "Puzzle",
    "Shooter",
    "Racing",
    "Strategy",
    "Fighting",
    "Music",
    "Role-playing (RPG)",
    "Turn-based strategy (TBS)",
    "Card & Board Game",
    "Point-and-click",
    "Visual Novel",
    "Tactical",
    "Real Time Strategy (RTS)",
    "Simulator",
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
            <Link to={`/classement/${ranking}`} className="ranking-link">
              Les meilleurs jeux du genre <span className="ranking-genre">{ranking}</span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RankingsPage;
