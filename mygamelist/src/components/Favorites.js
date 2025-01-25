import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Favorites.css";
import GameDetails from "./GameDetails.js";

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [selectedGame, setSelectedGame] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
    const favoritesWithIds = storedFavorites.map((game, index) => ({
      ...game,
      id: game.id || `temp-id-${index}`,
    }));
    setFavorites(favoritesWithIds);
  }, []);

  const handleRemoveFavorite = (gameId) => {
    const updatedFavorites = favorites.filter((game) => game.id !== gameId);
    setFavorites(updatedFavorites);
    localStorage.setItem("favorites", JSON.stringify(updatedFavorites));
  };

  const handleGameSelect = (game) => {
    setSelectedGame(game);
    window.scrollTo(0, 0);
  };

  const handleBack = () => {
    setSelectedGame(null);
  };

  if (selectedGame) {
    return <GameDetails game={selectedGame} onBack={handleBack} added />;
  }

  return (
    <div className="favorites">
      <button className="back-button" onClick={() => navigate(-1)}>
        Retour
      </button>
      <h2 className="favorites-title">Vos jeux favoris</h2>
      {favorites.length === 0 ? (
        <div className="no-favorites">
          <p>Vous n'avez pas de jeu en favoris.</p>
          <Link to="/">Cherchez vos jeux préférés</Link>
        </div>
      ) : (
        <div className="favorites-grid">
          {favorites.map((game, index) => (
            <div
              key={game.id || index}
              className="favorite-item"
              onClick={() => handleGameSelect(game)}
            >
              <img
                src={game.cover?.original || "/images/default-cover.png"}
                alt={game.title}
                className="favorite-cover"
              />
              <p className="favorite-title">{game.title}</p>
              <button
                onClick={(e) => {
                  e.stopPropagation(); // Prevent triggering the click event for opening details
                  handleRemoveFavorite(game.id);
                }}
                className="remove-button"
              >
                x
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;
