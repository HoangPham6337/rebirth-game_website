import React, { useState, useEffect } from "react";
import "./SearchBar.css";

function SearchBar({ images, onGameSelect }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredImages, setFilteredImages] = useState([]);
  const [filters, setFilters] = useState({
    genres: [],
    platforms: [],
    gameModes: [],
    perspectives: [],
    dlcs: false,
  });
  const [activeFilters, setActiveFilters] = useState({
    genres: [],
    platforms: [],
    gameModes: [],
    perspectives: [],
    dlcs: false,
  });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false); // Affiche ou masque le bloc filtre
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768); // Détecte les petits écrans

  const genreMapping = {
    RPG: "Role-Playing",
    Action: "Action",
    Aventure: "Adventure",
    FPS: "First-Person Shooter",
    Survie: "Survival",
    Stratégie: "Strategy",
    MMORPG: "Massively Multiplayer Online",
    Simulation: "Simulation",
    Sport: "Sports",
    Horreur: "Horror",
  };

  // Ajoute un écouteur d'événements pour surveiller la taille de l'écran
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768); // Met à jour le statut de l'écran mobile
    };

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const extractUnique = (key) =>
      Array.from(new Set(images.flatMap((image) => image[key] || [])));

    setFilters({
      genres: extractUnique("genres"),
      platforms: extractUnique("platforms"),
      gameModes: extractUnique("game_modes"),
      perspectives: extractUnique("player_perspectives"),
      dlcs: images.some((image) => image.dlcs?.length > 0),
    });
    setFilteredImages(images);

    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, [images]);

  const handleSearch = (e) => {
    setSearchQuery(e.target.value.toLowerCase());
  };

  const handleFilterChange = (key, value) => {
    setActiveFilters((prev) => {
      const updatedFilter = prev[key].includes(value)
        ? prev[key].filter((item) => item !== value)
        : [...prev[key], value];
      return { ...prev, [key]: updatedFilter };
    });
  };

  const handleClearFilters = () => {
    setActiveFilters({
      genres: [],
      platforms: [],
      gameModes: [],
      perspectives: [],
      dlcs: false,
    });
    setSearchQuery("");
  };

  const handleRankingClick = (category) => {
    const mappedGenre = genreMapping[category];
    const sortedByCategory = images.filter((image) =>
      image.genres.includes(mappedGenre)
    );

    setFilteredImages(sortedByCategory);
    setSearchQuery("");
    setActiveFilters({
      genres: [mappedGenre],
      platforms: [],
      gameModes: [],
      perspectives: [],
      dlcs: false,
    });
  };

  useEffect(() => {
    const filtered = images.filter((image) => {
      const matchesQuery = image.title.toLowerCase().includes(searchQuery);
      const matchesGenre =
        !activeFilters.genres.length ||
        activeFilters.genres.some((genre) => image.genres.includes(genre));
      const matchesPlatform =
        !activeFilters.platforms.length ||
        activeFilters.platforms.some((platform) =>
          image.platforms.includes(platform)
        );
      const matchesGameMode =
        !activeFilters.gameModes.length ||
        activeFilters.gameModes.some((mode) => image.game_modes.includes(mode));
      const matchesPerspective =
        !activeFilters.perspectives.length ||
        activeFilters.perspectives.some((perspective) =>
          image.player_perspectives.includes(perspective)
        );
      const matchesDlc =
        !activeFilters.dlcs || (activeFilters.dlcs && image.dlcs?.length > 0);

      return (
        matchesQuery &&
        matchesGenre &&
        matchesPlatform &&
        matchesGameMode &&
        matchesPerspective &&
        matchesDlc
      );
    });

    setFilteredImages(filtered);
  }, [searchQuery, activeFilters, images]);

  return (
    <div className="search-page">
      {isMobile && (
        <button
          className="filter-toggle"
          onClick={() => setShowFilters((prev) => !prev)} // Toggle l'affichage du bloc filtre
        >
          <i className="icon-">
              <img src="/images/filter.svg" alt="filter" />
            </i>
        </button>
      )}

      {/* Le bloc des filtres est toujours visible sur grand écran, et masqué sur mobile */}
      <div className={`filter-block ${isMobile && !showFilters ? 'hidden' : ''}`}>
        <h3>Filtres</h3>
        {Object.keys(filters).map((key) => (
          <div key={key} className="filter-section">
            <h4>{key.charAt(0).toUpperCase() + key.slice(1)}</h4>
            {Array.isArray(filters[key])
              ? filters[key].map((option) => (
                  <label key={option}>
                    <input
                      type="checkbox"
                      checked={activeFilters[key].includes(option)}
                      onChange={() => handleFilterChange(key, option)}
                    />
                    {option}
                  </label>
                ))
              : (
                  <label>
                    <input
                      type="checkbox"
                      checked={activeFilters[key]}
                      onChange={() => setActiveFilters((prev) => ({ ...prev, [key]: !prev[key] }))} 
                    />
                    Inclure DLCs
                  </label>
                )}
          </div>
        ))}
        <button className="apply-filters-button" onClick={handleClearFilters}>
          Filtrer
        </button>
      </div>

      <div className="results-container">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Rechercher des jeux..."
            value={searchQuery}
            onChange={handleSearch}
          />
        </div>
        {loading ? (
          <div>Chargement...</div>
        ) : filteredImages.length > 0 ? (
          <div className="search-results">
            {filteredImages.map((image) => (
              <div
                key={image.title}
                className="search-result-item"
                onClick={() => onGameSelect(image)}
              >
                <img src={image.image} alt={image.title} className="game-image" />
              </div>
            ))}
          </div>
        ) : (
          <div className="no-results">Aucun résultat trouvé.</div>
        )}
      </div>

      <div className="ranking-block">
        <h3>Classement</h3>
        <ul>
          <li onClick={() => handleRankingClick("RPG")}>Le RPG le plus populaire</li>
          <li onClick={() => handleRankingClick("Action")}>Le jeu d'action le plus populaire</li>
          <li onClick={() => handleRankingClick("Aventure")}>L'aventure la plus épique</li>
          <li onClick={() => handleRankingClick("FPS")}>Le FPS le plus populaire</li>
          <li onClick={() => handleRankingClick("Survie")}>Le jeu de survie le plus intense</li>
          <li onClick={() => handleRankingClick("Stratégie")}>Le jeu de stratégie le plus captivant</li>
          <li onClick={() => handleRankingClick("MMORPG")}>Le MMORPG le plus joué</li>
          <li onClick={() => handleRankingClick("Simulation")}>La meilleure simulation</li>
          <li onClick={() => handleRankingClick("Sport")}>Le jeu de sport le plus populaire</li>
          <li onClick={() => handleRankingClick("Horreur")}>Le jeu d'horreur le plus terrifiant</li>
        </ul>
      </div>
    </div>
  );
}

export default SearchBar;
