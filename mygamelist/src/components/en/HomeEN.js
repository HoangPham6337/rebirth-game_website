import React, { useState, useEffect } from "react";
import "../Home.css";
import Carousel from "../Carousel";
import GameDetails from "../GameDetails";
import SearchBarEN from "./SearchBarEN";

// Fonction pour récupérer les jeux par genre depuis l'API
const fetchTopRatedGamesByGenre = async (genre) => {
  try {
    const response = await fetch(`http://localhost:5001/top_rated_games_by_genre?genre=${genre}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error retrieving games by genre:", error);
    return [];
  }
};

function HomeEN() {
  const [isSearching, setIsSearching] = useState(false); // Indique si la recherche est active
  const [selectedGame, setSelectedGame] = useState(null); // Contient le jeu sélectionné
  const [gamesByGenre, setGamesByGenre] = useState({
    Platform: [],
    Adventure: [],
    "Role-playing (RPG)": [],
  });

  // Charger les jeux par genre lors du montage du composant
  useEffect(() => {
    const loadGamesByGenre = async () => {
      const platformGames = await fetchTopRatedGamesByGenre("Platform");
      const adventureGames = await fetchTopRatedGamesByGenre("Adventure");
      const rpgGames = await fetchTopRatedGamesByGenre("Role-playing (RPG)");

      setGamesByGenre({
        Platform: platformGames,
        Adventure: adventureGames,
        "Role-playing (RPG)": rpgGames,
      });
    };

    loadGamesByGenre();
  }, []);

  // Active la recherche
  const handleSearchClick = () => {
    setIsSearching(true);
    setSelectedGame(null); // Réinitialise le jeu sélectionné
  };

  // Gestion de la sélection d'un jeu
  const handleGameSelect = (game) => {
    setSelectedGame(game);
    window.scrollTo(0, 0); // Remonter en haut de la page
  };
  

  // Retourne à la recherche ou à la page d'accueil
  const handleBack = () => {
    if (selectedGame) {
      setSelectedGame(null);
    } else {
      setIsSearching(false);
    }
  };

  // Vue : Affichage des détails du jeu sélectionné
  if (selectedGame) {
    return <GameDetails game={selectedGame} onBack={handleBack} />;
  }

  // Vue : Recherche active
  if (isSearching) {
    return (
      <div className="search-only">
        <div className="search-header">
          <button className="back-button" onClick={handleBack}>
            Return
          </button>
          <SearchBarEN images={Object.values(gamesByGenre).flat()} onGameSelect={handleGameSelect} />
        </div>
      </div>
    );
  }

  // Vue : Accueil avec les carrousels
  return (
    <div className="home">
      <header className="header">
        <div className="logo">
          <span className="logo-text">GameVerse</span>
          <img src="/images/logo.png" alt="Logo" className="logo-img" />
        </div>
        <nav className="nav-icons">
          <a href="/">
            <i >
              <img src="/images/internet.svg" alt="language" className="icon-language"/>
            </i>
          </a>
          <button onClick={handleSearchClick} className="search-logo-button">
            <img
              src="/images/search.svg"
              alt="Logo de recherche"
              className="search-logo"
            />
          </button>
          <a href="/favorites">
            <i className="icon-favorite">
              <img src="/images/favorite.svg" alt="favorite" />
            </i>
          </a>
          <a href="/login">
            <i className="icon-login">
              <img src="/images/profile.svg" alt="login" />
            </i>
          </a>
        </nav>
      </header>

      <div className="cover-section">
        <img
          src="/images/affiche3.jpg"
          alt="Découvrez les jeux"
          className="cover-image"
        />
        <div className="cover-text">
          <h1 className="main-title">
            Discover the Best Video Games<br />
            <span className="secondary-title">
              Find, Explore, and Highlight your new favorites!
            </span>
          </h1>
          <p className="sub-title">
            Explore thousands of video games across all categories. 
            Find what suits you best with out intuitive search engine.<br /> 
            Discover top-rated games and trending hits — Never miss out on the hottest games!
          </p>
        </div>
      </div>

      <section className="trending">
        <h2>Top-rated games</h2>
        <div className="carousel-container">
          {["Platform", "Adventure", "Role-playing (RPG)"].map((genre, index) => {
            const topGames = gamesByGenre[genre];

            return (
              <div key={index} className="genre-section">
                <h3 className="genre-title">{genre}</h3>
                {topGames.length > 0 ? (
                  <Carousel images={topGames} onGameSelect={handleGameSelect} />
                ) : (
                  <p className="no-games">No game found for this genre.</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-logo">
            <img src="/images/logo.png" alt="Logo" className="footer-logo-img" />
          </div>
          <div className="footer-links">
            <ul>
              <li><a href="/about">About</a></li>
              <li><a href="/terms">Terms of service</a></li>
              <li><a href="/privacy">Privacy Policy</a></li>
              <li><a href="/contact">Contact</a></li>
            </ul>
          </div>
          <div className="footer-socials">
            <a href="https://facebook.com" target="_blank" className="social-icon" rel="noreferrer" >Facebook</a>
            <a href="https://twitter.com" target="_blank" className="social-icon" rel="noreferrer">Twitter</a>
            <a href="https://instagram.com" target="_blank" className="social-icon" rel="noreferrer">Instagram</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2024 GameVerse. All rights reserve.</p>
        </div>
      </footer>
    </div>
  );
}

export default HomeEN;
