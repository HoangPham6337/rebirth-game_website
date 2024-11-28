import { useEffect, useState } from "react";
import './Home.css';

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

function Carousel({ images }) {
  const [current, setCurrent] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  let timeOut = null;

  useEffect(() => {
    timeOut =
      autoPlay &&
      setTimeout(() => {
        slideRight();
      }, 2500);
  }, [current, autoPlay]);

  const slideRight = () => {
    setCurrent((current + 1) % images.length);
  };

  const slideLeft = () => {
    setCurrent((current - 1 + images.length) % images.length);
  };

  return (
    <div
      className="carousel"
      onMouseEnter={() => {
        setAutoPlay(false);
        clearTimeout(timeOut);
      }}
      onMouseLeave={() => {
        setAutoPlay(true);
      }}
    >
      <div className="carousel_wrapper">
        {images.map((image, index) => (
          <div
            key={index}
            className={
              index === current
                ? "carousel_card carousel_card-active"
                : "carousel_card"
            }
          >
            <img className="card_image" src={image.image} alt="" />
            <div className="card_overlay">
              <h2 className="card_title">{image.title}</h2>
            </div>

            {/* Flèches et Dots intégrés au même niveau */}
            {index === current && (
              <>
                <button
                  className="carousel_arrow carousel_arrow_left"
                  onClick={slideLeft}
                >
                  &lsaquo;
                </button>
                <button
                  className="carousel_arrow carousel_arrow_right"
                  onClick={slideRight}
                >
                  &rsaquo;
                </button>
                <div className="carousel_pagination">
                  {images.map((_, dotIndex) => (
                    <div
                      key={dotIndex}
                      className={
                        dotIndex === current
                          ? "pagination_dot pagination_dot-active"
                          : "pagination_dot"
                      }
                      onClick={() => setCurrent(dotIndex)}
                    ></div>
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Home;
