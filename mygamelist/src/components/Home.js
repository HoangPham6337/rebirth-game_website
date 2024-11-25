import React, { useState, useEffect } from 'react';
import './Home.css';

const trendingGames = [
  {
    id: 1,
    title: 'LIKE A DRAGON',
    coverUrl: '/images/yakuza_like_a_dragon.jpg',
  },
  {
    id: 2,
    title: 'YAKUZA 0',
    coverUrl: '/images/yakuza_0.jpg',
  },
  {
    id: 3,
    title: 'YAKUZA KIWAMI 2',
    coverUrl: '/images/yakuza_2.jpg',
  },
  // Ajoute d'autres jeux ici
];

function Home() {
  const [currentGameIndex, setCurrentGameIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      nextGame();
    }, 5000); // Défiler toutes les 5 secondes
    return () => clearInterval(interval);
  }, [currentGameIndex]);

  const nextGame = () => {
    setCurrentGameIndex((prevIndex) => (prevIndex + 1) % trendingGames.length);
  };

  const prevGame = () => {
    setCurrentGameIndex(
      (prevIndex) =>
        (prevIndex - 1 + trendingGames.length) % trendingGames.length
    );
  };

  // Calcul des indices des jeux visibles
  const previousGameIndex = (currentGameIndex - 1 + trendingGames.length) % trendingGames.length;
  const nextGameIndex = (currentGameIndex + 1) % trendingGames.length;

  return (
    <div className="home">
      <header className="header">
        <div className="logo">MyGameList</div>
        <nav className="nav-icons">
          <a href="/search"><i className="icon-search"><img src="/images/search.svg" alt="search" /></i></a>
          <a href="/favorites"><i className="icon-favorite"><img src="/images/favorite.svg" alt="favorite" /></i></a>
          <a href="/login"><i className="icon-login"><img src="/images/profile.svg" alt="login" /></i></a>
        </nav>
      </header>

      <div className="cover-section">
        <div className="cover-placeholder">
          {/* Remplace ceci par une image explicative */}
          <div className="cover-text">Découvrez et explorez vos jeux préférés</div>
        </div>
      </div>

      <section className="trending">
        <h2>Les jeux les plus appreciés</h2>
        <div className="carousel">
          <button className="arrow left" onClick={prevGame}>
            <img src="/images/arrow-left.svg" alt="Précédent" />
          </button>
          
          <div className="carousel-item small">
            <img
              src={trendingGames[previousGameIndex].coverUrl}
              alt={trendingGames[previousGameIndex].title}
            />
            <h3>{trendingGames[previousGameIndex].title}</h3>
          </div>

          <div className="carousel-item center">
            <img
              src={trendingGames[currentGameIndex].coverUrl}
              alt={trendingGames[currentGameIndex].title}
            />
            <h3>{trendingGames[currentGameIndex].title}</h3>
          </div>

          <div className="carousel-item small">
            <img
              src={trendingGames[nextGameIndex].coverUrl}
              alt={trendingGames[nextGameIndex].title}
            />
            <h3>{trendingGames[nextGameIndex].title}</h3>
          </div>

          <button className="arrow right" onClick={nextGame}>
            <img src="/images/arrow-right.svg" alt="Suivant" />
          </button>
        </div>
      </section>
    </div>
  );
}

export default Home;
