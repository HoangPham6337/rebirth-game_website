import React, { useState, useEffect, useRef } from "react";
import "./SearchBar.css";

const SearchBar = ({ images, onGameSelect }) => {
  const [searchQuery, setSearchQuery] = useState(""); // Recherche par titre
  const [filteredImages, setFilteredImages] = useState([]); // Images filtrées
  const [filterOptions, setFilterOptions] = useState({
    genres: [],
    platforms: [],
    game_modes: [],
    player_perspectives: [],
    game_engines: [],
    themes: [],
  }); // Options des filtres récupérées depuis l'API
  const [activeFilters, setActiveFilters] = useState({
    genres: [],
    platforms: [],
    game_modes: [],
    player_perspectives: [],
    game_engines: [],
    themes: [],
    dlcs: false,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const filterRef = useRef(null);
  const [expandedFilters, setExpandedFilters] = useState({
    genres: false,
    platforms: false,
    game_modes: false,
    player_perspectives: false,
    game_engines: false,
    themes: false,
  });
  const hasResults = filteredImages && filteredImages.length > 0;

  const imagesPerPage = 9;

  // Fetch les options des filtres depuis l'API
  const fetchFilters = async () => {
    try {
      const response = await fetch("http://localhost:5001/filters");
      const data = await response.json();
      setFilterOptions({
        genres: data.genres || [],
        platforms: data.platforms || [],
        game_modes: data.game_modes || [],
        player_perspectives: data.player_perspectives || [],
        game_engines: data.engines || [],
        themes: data.themes || [],
      });
    } catch (error) {
      console.error("Erreur lors de la récupération des filtres :", error);
    }
  };

  const fetchGames = async (title = "", page_number = 1, filters = {}) => {
    try {
      // Combine le titre, la page et les filtres en paramètres de requête
      const params = new URLSearchParams({
        title, // Ajoute le titre
        page_number, // Ajoute le numéro de page
        ...filters, // Ajoute les filtres actifs
      }).toString();
  
      // Effectue la requête avec les paramètres
      const response = await fetch(`http://localhost:5001/search_game?${params}`);
      const data = await response.json();
      console.log("Données récupérées :", data); // Debug
      return data;
    } catch (error) {
      console.error("Erreur lors de la récupération des jeux :", error);
      return [];
    }
  };
  
  
  
  

  useEffect(() => {
    fetchFilters(); // Charger les options des filtres au montage
  }, []);

  useEffect(() => {
    const loadGames = async () => {
      // Prépare les filtres actifs au format attendu
      const filters = {
        genres: activeFilters.genres.join(","),
        platforms: activeFilters.platforms.join(","),
        game_modes: activeFilters.game_modes.join(","),
        player_perspectives: activeFilters.player_perspectives.join(","),
        game_engines: activeFilters.game_engines.join(","),
        themes: activeFilters.themes.join(","),
        dlcs: activeFilters.dlcs ? "true" : "false",
      };
  
      // Appelle l'API avec le titre, les filtres et la page actuelle
      const games = await fetchGames(searchQuery, currentPage, filters);
      setFilteredImages(games || []);
    };
  
    loadGames();
  }, [searchQuery, currentPage, activeFilters]);
  
  
  

  const handleSearch = (e) => {
    setSearchQuery(e.target.value); // Met à jour la recherche
    setCurrentPage(1); // Réinitialise la pagination à la première page
  };
  

  const handleFilterChange = (key, value) => {
    setActiveFilters((prev) => {
      if (typeof prev[key] === "boolean") {
        return { ...prev, [key]: value };
      } else {
        const updatedFilter = prev[key].includes(value)
          ? prev[key].filter((item) => item !== value)
          : [...prev[key], value];
        return { ...prev, [key]: updatedFilter };
      }
    });
    setCurrentPage(1);
  };

  const handlePageChange = async (direction) => {
    if (direction === "next") {
      setCurrentPage((prev) => prev + 1);
    } else if (direction === "prev" && currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handleClearFilters = () => {
    setActiveFilters({
      genres: [],
      platforms: [],
      game_modes: [],
      player_perspectives: [],
      game_engines: [],
      themes: [],
      dlcs: false,
    });
    setSearchQuery("");
    setCurrentPage(1);
  };


  const toggleExpandFilter = (key) => {
    setExpandedFilters((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };
  
  const renderFilterSection = (key, options) => (
    <div className="filter-section" key={key}>
      <h4>{key.charAt(0).toUpperCase() + key.slice(1)}</h4>
      <div className="filter-options">
        {options.slice(0, expandedFilters[key] ? options.length : 4).map((option) => (
          <label key={option}>
            <input
              type="checkbox"
              checked={activeFilters[key].includes(option)}
              onChange={() => handleFilterChange(key, option)}
            />
            {option}
          </label>
        ))}
      </div>
      {options.length > 4 && (
        <button className="see-more" onClick={() => toggleExpandFilter(key)}>
          {expandedFilters[key] ? "Voir moins" : "Voir plus"}
        </button>
      )}
    </div>
  );

  return (
    <div className="search-page">
      <div className="filter-block">
        <h3>Filtres</h3>
        {Object.keys(filterOptions).map((key) =>
          renderFilterSection(key, filterOptions[key])
        )}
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
        <div className="search-results">
          {filteredImages.map((image) => (
            <div
              key={image.title}
              className="search-result-item"
              onClick={() => onGameSelect(image)}
            >
              <img src={image.cover.original} alt={image.title} />
            </div>
          ))}
        </div>
        {(
          <div className="pagination">
            <button
              className="pagination-button"
              onClick={() => handlePageChange("prev")}
              disabled={currentPage === 1}
              style={{ visibility: currentPage === 1 ? "hidden" : "visible"}}
            >
              Précédent
            </button>
            <span
              style={{ visibility: hasResults ? "visible" : "hidden" }}
            >
              Page {currentPage}
            </span>
            <button
              className="pagination-button"
              onClick={() => handlePageChange("next")}
              disabled={!filteredImages.length || filteredImages.length < imagesPerPage}
              style={
                {
                  visibility: !filteredImages.length || filteredImages.length < imagesPerPage
                    ? "hidden"
                    : "visible",
                }
                }
            >
              Suivant
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchBar;

