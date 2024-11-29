import React, { useState, useEffect } from "react";
import "./Carousel.css";

function Carousel({ images }) {
  const [current, setCurrent] = useState(0);
  const [startX, setStartX] = useState(null); // Position de départ du swipe
  const [isSwiping, setIsSwiping] = useState(false); // Pour éviter le conflit avec le clic

  useEffect(() => {
    const autoPlay = setInterval(() => {
      slideRight();
    }, 2500);

    if (isSwiping) {
      clearInterval(autoPlay); // Désactive l'autoplay pendant le swipe
    }

    return () => clearInterval(autoPlay);
  }, [current, isSwiping]);

  const slideRight = () => {
    setCurrent((current + 1) % images.length);
  };

  const slideLeft = () => {
    setCurrent((current - 1 + images.length) % images.length);
  };

  const handleTouchStart = (e) => {
    setStartX(e.touches[0].clientX); // Enregistre la position initiale du toucher
    setIsSwiping(true);
  };

  const handleTouchMove = (e) => {
    if (!startX) return;

    const currentX = e.touches[0].clientX;
    const diff = startX - currentX;

    // Si la différence est significative, cela indique un swipe
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        slideRight(); // Swipe à gauche (vers l'image suivante)
      } else {
        slideLeft(); // Swipe à droite (vers l'image précédente)
      }

      setStartX(null); // Réinitialise pour éviter les swipes répétés
    }
  };

  const handleTouchEnd = () => {
    setStartX(null); // Réinitialise la position de départ
    setIsSwiping(false); // Le swipe est terminé
  };

  return (
    <div
      className="carousel"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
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
            <img className="card_image" src={image.image} alt={image.title} />
            <div className="card_overlay">
              <h2 className="card_title">{image.title}</h2>
            </div>
          </div>
        ))}
      </div>
      <button className="carousel_arrow carousel_arrow_left" onClick={slideLeft}>
        &lsaquo;
      </button>
      <button className="carousel_arrow carousel_arrow_right" onClick={slideRight}>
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
    </div>
  );
}

export default Carousel;
