import React, { useState, useEffect } from "react";
import "./SearchBar.css";

function SearchBar({ images, onGameSelect }) {
  const [searchQuery, setSearchQuery] = useState(""); // Initialise avec une chaîne vide pour la recherche
  const [filteredImages, setFilteredImages] = useState([]); // Images filtrées, commence vide
  const [activeFilters, setActiveFilters] = useState({
    genres: [],
    platforms: [],
    game_modes: [],
    player_perspectives: [],
    game_engines:[],
    themes:[],
    dlcs: false,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  const [currentPage, setCurrentPage] = useState(1); // Page actuelle, commence à 1
  const imagesPerPage = 9; // Nombre d'images par page

  // Fonction fetch pour récupérer les jeux avec un titre et des filtres donnés
  const fetchGames = async (title = "", page_number = 1, filters = {}) => {
    try {
      // Construction de la requête fetch avec les paramètres de recherche et de filtrage
      const filterParams = new URLSearchParams({
        title,
        page_number,
        ...filters,
      }).toString();

      const response = await fetch(`http://localhost:5001/search_game?${filterParams}`);
      const data = await response.json();
      return data; // Retourne les jeux récupérés
    } catch (error) {
      console.error("Erreur lors de la récupération des jeux :", error);
      return [];
    }
  };

  // Détecte si l'écran est mobile
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Effectue une requête fetch pour charger les jeux au démarrage
  useEffect(() => {
    const loadGames = async () => {
      // Construire les filtres à partir des états actifs
      const filters = {
        genres: activeFilters.genres.join(","),
        platforms: activeFilters.platforms.join(","),
        game_modes: activeFilters.game_modes.join(","),
        player_perspectives: activeFilters.player_perspectives.join(","),
        game_engines: activeFilters.game_engines.join(","),
        themes: activeFilters.themes.join(","),
        dlcs: activeFilters.dlcs ? "true" : "false",
      };
  
      try {
        // Effectuer la requête de recherche avec les filtres actifs
        const games = await fetchGames(searchQuery, currentPage, filters);
  
        // Vérifier que la réponse est un tableau
        if (Array.isArray(games)) {
          // Filtrer les jeux en fonction des perspectives du joueur et des moteurs de jeu
          const filteredGames = games.filter((game) => {
            const matchesSearchQuery = game.title.toLowerCase().includes(searchQuery.toLowerCase());
  
            // Vérification des perspectives du joueur
            const matchesPlayerPerspective =
              activeFilters.player_perspectives.length === 0 ||
              game.player_perspectives.some((perspective) =>
                activeFilters.player_perspectives.includes(perspective)
              );
  
            // Vérification des moteurs de jeu
            const matchesGameEngine =
              activeFilters.game_engines.length === 0 ||
              game.game_engines.some((engine) =>
                activeFilters.game_engines.includes(engine)
              );
              
              const matchesThemes =
              activeFilters.themes.length === 0 ||
              game.themes.some((theme) =>
                activeFilters.themes.includes(theme)
              );
  
            // Retourner vrai si le jeu correspond à tous les filtres
            return matchesSearchQuery && matchesPlayerPerspective && matchesGameEngine && matchesThemes;
          });
  
          setFilteredImages(filteredGames); // Mettre à jour les jeux filtrés dans l'état
        } else {
          console.error("La réponse de l'API n'est pas un tableau", games);
          setFilteredImages([]); // Si la réponse n'est pas un tableau, vider les résultats
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des jeux :", error);
        setFilteredImages([]); // En cas d'erreur, vider les résultats
      }
    };
  
    loadGames();
  }, [searchQuery, currentPage, activeFilters]); // Recharger les jeux lorsque searchQuery, currentPage ou activeFilters changent
  
 
  // Fonction de pagination : obtient les images pour la page actuelle
  const getCurrentPageImages = () => {
    const indexOfLastImage = currentPage * imagesPerPage;
    const indexOfFirstImage = indexOfLastImage - imagesPerPage;
    return filteredImages.slice(indexOfFirstImage, indexOfLastImage);
  };

  // Gérer le changement de page
  const handlePageChange = (direction) => {
    if (direction === "next" && currentPage * imagesPerPage < filteredImages.length) {
      setCurrentPage(currentPage + 1); // Incrémenter la page
    }
    if (direction === "prev" && currentPage > 1) {
      setCurrentPage(currentPage - 1); // Décrémenter la page
    }
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value); // Met à jour la recherche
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
      game_modes: [],
      player_perspectives: [],
      game_engines:[],
      themes:[],
      dlcs: false,
    });
    setSearchQuery(""); // Réinitialiser la barre de recherche
  };

  const handleRankingClick = (genre) => {
    const filteredByGenre = images.filter((image) => image.genres.includes(genre));
    setFilteredImages(filteredByGenre);
    setSearchQuery(""); // Réinitialise la recherche
    setActiveFilters({
      genres: [],
      platforms: [],
      game_modes: [],
      player_perspectives: [],
      game_engines:[],
      themes:[],
      dlcs: false,
    });
  };

  return (
    <div className="search-page">
      {isMobile && (
        <button
          className="filter-toggle"
          onClick={() => setShowFilters((prev) => !prev)}
        >
          <i className="icon-">
            <img src="/images/filter.svg" alt="filter" />
          </i>
        </button>
      )}

      <div className={`filter-block ${isMobile && !showFilters ? "hidden" : ""}`}>
        <h3>Filtres</h3>
        <div className="filter-section">
  <h4>Genres</h4>
  <div className="filter-options">
    {Array.from(new Set(images.flatMap((img) => img.genres || []))).map((genre) => (
      <label key={genre}>
        <input
          type="checkbox"
          checked={activeFilters.genres.includes(genre)}
          onChange={() => handleFilterChange("genres", genre)}
        />
        {genre}
      </label>
    ))}
  </div>
</div>

<div className="filter-section">
  <h4>Plateformes</h4>
  <div className="filter-options">
    {Array.from(new Set(images.flatMap((img) => img.platforms || []))).map((platform) => (
      <label key={platform}>
        <input
          type="checkbox"
          checked={activeFilters.platforms.includes(platform)}
          onChange={() => handleFilterChange("platforms", platform)}
        />
        {platform}
      </label>
    ))}
  </div>
</div>

{/* Ajout des autres filtres */}
<div className="filter-section">
  <h4>Modes de jeu</h4>
  <div className="filter-options">
    {Array.from(new Set(images.flatMap((img) => img.game_modes || []))).map((mode) => (
      <label key={mode}>
        <input
          type="checkbox"
          checked={activeFilters.game_modes.includes(mode)}
          onChange={() => handleFilterChange("game_modes", mode)}
        />
        {mode}
      </label>
    ))}
  </div>
</div>


{/* Nouveau filtre pour les thèmes */}
<div className="filter-section">
          <h4>Thèmes</h4>
          <div className="filter-options">
            {Array.from(new Set(images.flatMap((img) => img.themes || []))).map((theme) => (
              <label key={theme}>
                <input
                  type="checkbox"
                  checked={activeFilters.themes.includes(theme)}
                  onChange={() => handleFilterChange("themes", theme)}
                />
                {theme}
              </label>
            ))}
          </div>
        </div>

{/* DLCs */}
<div className="filter-section">
  <h4>DLCs</h4>
  <label>
    <input
      type="checkbox"
      checked={activeFilters.dlcs}
      onChange={() => handleFilterChange("dlcs", !activeFilters.dlcs)}
    />
    Inclure les DLCs
  </label>
</div>


        <button className="apply-filters-button" onClick={handleClearFilters}>
          Réinitialiser les filtres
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
        {filteredImages.length > 0 ? (
          <div className="search-results">
            {getCurrentPageImages().map((image) => (
              <div
                key={image.title}
                className="search-result-item"
                onClick={() => onGameSelect(image)}
              >
                <img
                  src={image.cover.original} // Utilisation de l'image originale
                  alt={image.title}
                  className="game-image"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="no-results">Aucun résultat trouvé.</div>
        )}

        {/* Pagination */}
        <div className="pagination">
          <button
            className="pagination-button"
            onClick={() => handlePageChange("prev")}
            disabled={currentPage === 1}
          >
            Précédent
          </button>
          <span>Page {currentPage}</span>
          <button
            className="pagination-button"
            onClick={() => handlePageChange("next")}
            disabled={currentPage * imagesPerPage >= filteredImages.length}
          >
            Suivant
          </button>
        </div>
      </div>

      <div className="ranking-block">
        <h3>Classement</h3>
        {["Role-playing (RPG)", "Action", "Adventure", "Sports", "Simulation"].map((genre) => (
          <li key={genre} onClick={() => handleRankingClick(genre)}>
            Top {genre}
          </li>
        ))}
      </div>
    </div>
  );
}

export default SearchBar;
