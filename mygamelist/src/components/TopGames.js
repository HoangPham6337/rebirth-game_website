import React, { useState, useEffect } from "react";
import GameDetails from "./GameDetails.js";
import { useParams, useNavigate } from "react-router-dom";
import "./TopGames.css";

const TopGames = () => {
  const { genre } = useParams();
  const navigate = useNavigate();
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedGame, setSelectedGame] = useState(null); // Jeu sélectionné

  useEffect(() => {
    const fetchGames = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `http://localhost:5001/top_rated_games_by_genre?genre=${genre}`
        );
        if (!response.ok) {
          throw new Error("Erreur lors de la récupération des jeux.");
        }

        const data = await response.json();
        setGames(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchGames();
  }, [genre]);

  if (loading) {
    return <p>Chargement des jeux...</p>;
  }

  if (error) {
    return <p style={{ color: "red" }}>Erreur: {error}</p>;
  }

  const handleBack = () => {
    if (selectedGame) {
      setSelectedGame(null); // Quitte GameDetails
    } else {
      navigate(-1); // Retourne à la page précédente
    }
  };

  const handleGameClick = (game) => {
    setSelectedGame(game); // Définit le jeu sélectionné pour afficher ses détails
  };

  if (selectedGame) {
    return <GameDetails game={selectedGame} onBack={handleBack} />;
  }

  return (
    <div className="top-games">
      <h3>Top Jeux pour le genre : {genre}</h3>
      <button className="back-button" onClick={handleBack}>
        Retour
      </button>

      {games.length > 0 ? (
        <>
          {/* Disposition des trois premiers jeux */}
          <div className="top-three">
            <div className="game-container">
              <span className="rank-badge-2">#2</span>
              <div
                className="game-cover small"
                onClick={() => handleGameClick(games[1])}
              >
                <img src={games[1].cover.original} alt={games[1].title} />
              </div>
              <p className="game-title">{games[1].title}</p>
            </div>

            <div className="game-container">
              <span className="rank-badge-1">#1</span>
              <div
                className="game-cover large"
                onClick={() => handleGameClick(games[0])}
              >
                <img src={games[0].cover.original} alt={games[0].title} />
              </div>
              <p className="game-title">{games[0].title}</p>
            </div>

            <div className="game-container">
              <span className="rank-badge-3">#3</span>
              <div
                className="game-cover small"
                onClick={() => handleGameClick(games[2])}
              >
                <img src={games[2].cover.original} alt={games[2].title} />
              </div>
              <p className="game-title">{games[2].title}</p>
            </div>
          </div>

          {/* Tableau pour les jeux de 4 à 10 */}
          <div className="game-table">
            <table>
              <thead>
                <tr>
                  <th>Rang</th>
                  <th>Nom</th>
                  <th>Platforms</th>
                  <th>Genres</th>
                  <th>Developers</th>
                  <th>Publishers</th>
                  <th>Themes</th>
                  <th>Release Date</th>
                </tr>
              </thead>
              <tbody>
                {games.slice(3, 10).map((game, index) => (
                  <tr key={index}>
                    <td>{index + 4}</td>
                    <td onClick={() => handleGameClick(game)}>
                      <a href="#">{game.title}</a>
                    </td>
                    <td>{game.platforms.join(", ")}</td>
                    <td>{game.genres.join(", ")}</td>
                    <td>{game.developers.join(", ")}</td>
                    <td>{game.publishers.join(", ")}</td>
                    <td>{game.themes.join(", ")}</td>
                    <td>{game.release_date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p>Aucun jeu trouvé pour ce genre.</p>
      )}
    </div>
  );
};

export default TopGames;
