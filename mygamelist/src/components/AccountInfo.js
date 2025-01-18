import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import './AccountInfo.css';

const fetchTopRatedGamesByGenre = async (genre) => {
  const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5001";
  try {
    const response = await fetch(`${BASE_URL}/top_rated_games_by_genre?genre=${genre}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Erreur lors de la récupération des jeux par genre :", error);
    return [];
  }
};

const AccountInfo = () => {
  const [avatar, setAvatar] = useState(null);
  const [username, setUsername] = useState('MikyAT');
  const [email, setEmail] = useState('michaelatici9@email.com');
  const [memberSince, setMemberSince] = useState('Janvier 2025');
  const [bio, setBio] = useState('Salut la team !');
  const [gameList, setGameList] = useState([]);
  const [selectedGames, setSelectedGames] = useState([]);  // Liste des jeux sélectionnés
  const [loadingGames, setLoadingGames] = useState(false);
  const [error, setError] = useState(null);
  const [currentColorIndex, setCurrentColorIndex] = useState(0);
  const navigate = useNavigate();
  const [connectedDevices, setConnectedDevices] = useState(['Device 1', 'Device 2']);
  const colors = [
    "#ff5733", "#33ff57", "#3357ff", "#ff33a8", "#a833ff",
    "#33ffe4", "#ffe433", "#ff8333", "#6eff33", "#ff3333"
  ];

  const changeColor = () => {
    setCurrentColorIndex((prevIndex) => (prevIndex + 1) % colors.length);
  };

  const genres = ["Aventure"];

  useEffect(() => {
    const loadGamesByGenre = async () => {
      setLoadingGames(true);
      try {
        const promises = genres.map((genre) => fetchTopRatedGamesByGenre(genre));
        const results = await Promise.all(promises);
        const newGamesByGenre = genres.reduce((acc, genre, index) => {
          acc[genre] = results[index] || [];
          return acc;
        }, {});
        
        setGameList(newGamesByGenre["Aventure"] || []);
      } catch (err) {
        setError("Erreur lors du chargement des jeux");
      } finally {
        setLoadingGames(false);
      }
    };

    loadGamesByGenre();
  }, []);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(URL.createObjectURL(file));
    }
  };

  const handleBack = () => {
    navigate(-1); // Retour à la page précédente
  };

  const handleGameSelection = (e) => {
    const selectedGame = e.target.value;
    if (selectedGames.length < 3 && !selectedGames.includes(selectedGame)) {
      setSelectedGames([...selectedGames, selectedGame]);
    }
  };

  const handleGameRemove = (gameTitle) => {
    setSelectedGames(selectedGames.filter((game) => game !== gameTitle));
  };

  return (
    <div className="account-info">
      <button className="back-button" onClick={handleBack}>Retour</button>
      <h2 className="account-title">Mon Compte</h2>

      <div className="overlay-card" style={{ "--overlay-card-top-color": colors[currentColorIndex] }}>
        <div className="color-button-container">
          <button onClick={changeColor} className="btn blue-outline">
            Changer la couleur
          </button>
        </div>
        <div className="avatar-section" style={{ justifyContent: 'center' }}>
          <div className="avatar-container">
            <div className="avatar" style={{ backgroundImage: `url(${avatar || ''})` }}></div>
            <input
              type="file"
              id="avatar-upload"
              style={{ display: 'none' }}
              onChange={handleAvatarChange}
            />
            <label htmlFor="avatar-upload" className="edit-avatar-btn">Modifier l'avatar</label>
          </div>
        </div>

        <div className="account-details">
          <div className="bio">
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="bio-textarea"
            />
          </div>
          <div className="account-info-row">
            <div className="account-detail">
              <h4>Nom d'utilisateur</h4>
              <p>{username}</p>
            </div>
            <div className="account-detail">
              <h4>Email</h4>
              <p>{email}</p>
            </div>
            <div className="account-detail">
              <h4>Membre depuis</h4>
              <p>{memberSince}</p>
            </div>
          </div>

          {/* Sélection de jeux via une liste déroulante */}
          <div className="games-selection">
            <h4>Choisir vos jeux</h4>
            <p className="description">Choisissez jusqu'à 3 jeux parmi la liste ci-dessous.</p>
            <select onChange={handleGameSelection} value="">
              <option value="">Choisir un jeu</option>
              {gameList.length > 0 ? (
                gameList.map((game, index) => (
                  <option key={index} value={game.title}>
                    {game.title}
                  </option>
                ))
              ) : loadingGames ? (
                <option>Chargement...</option>
              ) : (
                <option>{error || 'Aucun jeu disponible'}</option>
              )}
            </select>

            {/* Liste des jeux sélectionnés */}
            <div className="selected-games">
              {selectedGames.length === 0 ? (
                <p>Aucun jeu sélectionné</p>
              ) : (
                selectedGames.map((gameTitle, index) => (
                  <div key={index} className="game-item">
                    <p>{gameTitle}</p>
                    <button onClick={() => handleGameRemove(gameTitle)} className="remove-game-btn">
                      Supprimer
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="account-actions">
        <div className="action">
          <h4>Derniers Appareils Connectés</h4>
          <p className="description">Voici les appareils récemment utilisés pour accéder à votre compte.</p>
          <ul>
            {connectedDevices.map((device, index) => (
              <li key={index}>{device}</li>
            ))}
          </ul>
        </div>
        <div className="action">
          <h4>Modifier le Mot de Passe</h4>
          <p className="description">Mettez à jour votre mot de passe pour renforcer la sécurité.</p>
          <button className="btn blue-outline">Modifier le mot de passe</button>
        </div>
        <div className="action">
          <h4>Se Déconnecter</h4>
          <p className="description">Déconnectez-vous de votre compte en toute sécurité.</p>
          <button className="btn red-outline">Se déconnecter</button>
        </div>
        <div className="action">
          <h4>Supprimer le Compte</h4>
          <p className="description">Supprimez définitivement votre compte si nécessaire.</p>
          <button className="btn red">Supprimer mon compte</button>
        </div>
      </div>
    </div>
  );
};

export default AccountInfo;
