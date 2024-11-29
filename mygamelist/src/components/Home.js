import React from "react";
import "./Home.css";
import Carousel from "./Carousel";

function Home({ images }) {
  const imagesGroup1 = images.slice(0, 3);
  const imagesGroup2 = images.slice(3, 6);
  const imagesGroup3 = images.slice(6, 9);

  return (
    <div className="home">
      <header className="header">
        <div className="logo">
          <span className="logo-text">GameVerse</span>
          <img src="/images/logo.png" alt="Logo" className="logo-img" />
        </div>
        <nav className="nav-icons">
          <a href="/search">
            <i className="icon-search">
              <img src="/images/search.svg" alt="search" />
            </i>
          </a>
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
            Découvrez les Meilleurs Jeux Vidéo<br />
            <span className="secondary-title">Trouvez. Explorez et Favorisez vos Nouveautés !</span>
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
          <Carousel images={imagesGroup1} />
          <Carousel images={imagesGroup2} />
          <Carousel images={imagesGroup3} />
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-logo">
            <img src="/images/logo.png" alt="Logo" className="footer-logo-img" />
          </div>
          <div className="footer-links">
            <ul>
              <li><a href="/about">À propos</a></li>
              <li><a href="/terms">Conditions d'utilisation</a></li>
              <li><a href="/privacy">Politique de confidentialité</a></li>
              <li><a href="/contact">Contact</a></li>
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
