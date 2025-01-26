import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Favorites.css";
import GameDetails from "./GameDetails.js";
import fetchWrapper from "../fetchWrapper.js";
import { jwtDecode } from "jwt-decode";

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [selectedGame, setSelectedGame] = useState(null);
  const navigate = useNavigate();

  const accessToken = localStorage.getItem('accessToken');
    let accesTokenData;
    if (accessToken) {
      accesTokenData = jwtDecode(accessToken);
    }
    const user_id = accesTokenData?.user_id;


  useEffect(() => {
   const fetchUserList = async () => {
  try {
   
    const response = await fetchWrapper("http://localhost:5001/gamelist/", "GET", true, { user_id } );

    if (response.ok) {
      const responseBody = await response?.json();
      const userGameList = responseBody?.data;
      console.log(userGameList)
      setFavorites(userGameList);
    }

  } catch (e) {
      console.error("An error has occured: ",e.message);
  }

   }

   fetchUserList();
  }, [favorites]);

  const handleRemoveFavorite = async (gameId) => {
    
    const data = { 
      user_id,
      game_id:gameId 
    } 
  
   try {
    console.log("clique");
      const response = await fetchWrapper("http://localhost:5001/gamelist/del_game", "POST", true, data);

      if (response.ok) {
        const responseBody = await response?.json();
        console.log("Valeur du corps de la response:",responseBody)
        const updatedFavorites =  responseBody?.data;
        setFavorites(updatedFavorites);
        console.log("Jeu supprimé", gameId)
        
      } else {
        throw new Error("Problem encountered during list update");
      }
      

   } catch (e) {
      console.error("An error has occured: ",e.message);
   }
  };

  const handleGameSelect = (game) => {
    setSelectedGame(game);
    window.scrollTo(0, 0);
  };

  const handleBack = () => {
    setSelectedGame(null);
  };

  if (selectedGame) {
    return <GameDetails game={selectedGame} onBack={handleBack} added />;
  }

  return (
    <div className="favorites">
      <button className="back-button" onClick={() => navigate(-1)}>
        Retour
      </button>
      <h2 className="favorites-title">Vos jeux favoris</h2>
      {favorites.length === 0 ? (
        <div className="no-favorites">
          <p>Vous n'avez pas de jeu en favoris.</p>
          <Link to="/">Cherchez vos jeux préférés</Link>
        </div>
      ) : (
        <div className="favorites-grid">
          {favorites.map((game, index) => (
            <div
              key={game.id || index}
              className="favorite-item"
              onClick={() => handleGameSelect(game)}
            >
              <img
                src={game.cover?.original || "/images/default-cover.png"}
                alt={game.title}
                className="favorite-cover"
              />
              <p className="favorite-title">{game.title}</p>
              <button
                onClick={(e) => {
                  e.stopPropagation(); // Prevent triggering the click event for opening details
                  handleRemoveFavorite(game.game_id);
                }}
                className="remove-button"
              >
                x
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;
