<<<<<<< HEAD
import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./Home.css";
import SearchBar from "./SearchBar";
import Carousel from "./Carousel";
import GameDetails from "./GameDetails";
import { useNavigate } from "react-router-dom";
=======
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Home.css";
import SearchBar from "./SearchBar.js";
import Carousel from "./Carousel.js";
import GameDetails from "./GameDetails.js";
>>>>>>> 34de2f7454faf0f9700d801e6f838f36bb354ebd

// Fonction pour récupérer les jeux par genre depuis l'API
const fetchTopRatedGamesByGenre = async (genre) => {
  try {
    const response = await fetch(`http://localhost:5001/top_rated_games_by_genre?genre=${genre}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Erreur lors de la récupération des jeux par genre :", error);
    return [];
  }
};

function Home() {
  const [isSearching, setIsSearching] = useState(false); // Indique si la recherche est active
  const [selectedGame, setSelectedGame] = useState(null); // Contient le jeu sélectionné
  const [gamesByGenre, setGamesByGenre] = useState({
    Plateforme: [],
    Aventure: [],
    Indépendant: [],
  });
  const [showPopup, setShowPopup] = useState(false); // État pour contrôler l'affichage du pop-up
  const [showAllRankings, setShowAllRankings] = useState(false); // Contrôle l'affichage "Voir plus"
  const logoRef = useRef(null); // Référence au logo pour positionner le pop-up
  const navigate = useNavigate();
  const timeoutId = useRef(null); // Pour garder la référence du timeout

  // Fonction pour afficher ou cacher le pop-up
  const handleMouseEnter = () => {
    setShowPopup(true);
    if (timeoutId.current) {
      clearTimeout(timeoutId.current); // Annule le timeout si la souris revient sur le logo
    }
  };

  const handleMouseLeave = () => {
    // Délai de 1 seconde avant de cacher le pop-up
    timeoutId.current = setTimeout(() => {
      setShowPopup(false);
    }, 1000); // 1000 ms = 1 seconde
  };

  const handleGenreClick = (genre) => {
    navigate(`/classement/${genre}`);
  };

  // Charger les jeux par genre lors du montage du composant
  useEffect(() => {
    const loadGamesByGenre = async () => {
      try {
        const plateformeGames = await fetchTopRatedGamesByGenre("Plateforme"); // Français
        const aventureGames = await fetchTopRatedGamesByGenre("Aventure"); // Français
        const independantGames = await fetchTopRatedGamesByGenre("Indépendant"); // Français

        setGamesByGenre({
          Plateforme: plateformeGames || [],
          Aventure: aventureGames || [],
          Indépendant: independantGames || [],
        });
      } catch (error) {
        console.error("Erreur lors du chargement des jeux :", error);
      }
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
  const toggleShowAll = () => {
    setShowAllRankings((prev) => !prev);
  };
  const genresList = [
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

  const genresToShow = showAllRankings ? genresList : genresList.slice(0, 3); // Affiche les 3 premiers genres ou tous selon l'état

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
            Retour
          </button>
          <SearchBar
            images={Object.values(gamesByGenre).flat()} // Toutes les images combinées
            onGameSelect={handleGameSelect}
          />
        </div>
      </div>
    );
  }

  // Vue : Accueil avec les carrousels
  return (
    <div className="home">
      <header className="header">
        <span className="logo-text">GameVerse</span>
        <nav className="nav-icons">
        <button onClick={handleSearchClick} className="nav-item search-logo-button">
      <span className="nav-text">Recherche</span>
      <img src="/images/search.svg" alt="Logo de recherche" className="icon responsive-only" />
    </button>

    <div
  className="logo"
  ref={logoRef}
  onMouseEnter={handleMouseEnter}
  onMouseLeave={handleMouseLeave}
>
  <Link to="/classement" className="nav-item">
    <span className="nav-text">Classement</span>
    <img src="/images/crown.svg" alt="Classement" className="icon responsive-only" />
      </Link>

            {/* Le pop-up qui apparaît sous le logo */}
          {showPopup && (
            <div className={`popup ${showPopup ? "visible" : ""}`}>
              <ul className="ranking-list">
                {genresToShow.map((genre, index) => (
                  <li key={index} onClick={() => handleGenreClick(genre)}>
                    Les meilleurs jeux de {genre}
                  </li>
                ))}
              </ul>

              {/* Bouton Voir plus/moins */}
              <button className="voir-plus-btn" onClick={toggleShowAll}>
                {showAllRankings ? "Voir moins" : "Voir plus"}
              </button>
            </div>
          )}
          </div>

          <Link to="/favorites" className="nav-item">
      <span className="nav-text">Favoris</span>
      <img src="/images/favorite.svg" alt="Favoris" className="icon responsive-only" />
    </Link>
          <Link to="/login" className="nav-item">
      <span className="nav-text">Compte</span>
      <img src="/images/profile.svg" alt="Compte" className="icon responsive-only" />
    </Link>
          <button onClick={handleSearchClick} className="search-logo-button">
            <img src="/images/search.svg" alt="Logo de recherche" className="search-logo" />
          </button>
          <Link to="/favorites">
            <i className="icon-favorite">
              <img src="/images/favorite.svg" alt="favorite" />
            </i>
          </Link>
          <Link to="/login">
            <i className="icon-login">
              <img src="/images/profile.svg" alt="login" />
            </i>
          </Link>
        </nav>
      </header>

      <div className="cover-section">
        <img src="/images/affiche3.jpg" alt="Découvrez les jeux" className="cover-image" />
        <div className="cover-text">
          <h1 className="main-title">
            Découvrez les Meilleurs Jeux Vidéo
            <br />
            <span className="secondary-title">
              Trouvez. Explorez et Favorisez vos Nouveautés !
            </span>
          </h1>
          <p className="sub-title">
            Explorez des milliers de jeux vidéos dans toutes les catégories. Trouvez
            ce qui vous correspond le mieux grâce à notre moteur de recherche
            intuitif.<br /> Découvrez les jeux les mieux notés dans chaque catégorie et
            consultez les classements les plus populaires pour ne jamais manquer les
            incontournables.
          </p>
        </div>
      </div>

      <section className="trending">
        <h2>Les jeux les plus appréciés</h2>
        <div className="carousel-container">
          {["Plateforme", "Aventure", "Indépendant"].map((genre, index) => {
            const topGames = gamesByGenre[genre] || []; // Par défaut, tableau vide
            return (
              <div key={index} className="genre-section">
                <h3 className="genre-title">{genre}</h3>
                {topGames.length > 0 ? (
                  <Carousel images={topGames} onGameSelect={handleGameSelect} />
                ) : (
                  <p className="no-games">Aucun jeu trouvé pour ce genre.</p>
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
              <li><Link to="./about">À propos</Link></li>
              <li><Link to="./terms">Conditions d'utilisation</Link></li>
              <li><Link to="./privacy">Politique de confidentialité</Link></li>
            </ul>
          </div>
          <div className="footer-socials">
            <a href="https://facebook.com" target="_blank" className="social-icon">Facebook</a>
            <a href="https://twitter.com" target="_blank" className="social-icon">Twitter</a>
            <a href="https://instagram.com" target="_blank" className="social-icon">Instagram</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2024 GameVerse. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;
