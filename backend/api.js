const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const mongoose = require("mongoose");
const Game = require("./models/Game");

// Configuration
const app = express();
const PORT = 5001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Fonction utilitaire pour transformer les données
const transformToFrench = (game) => {
  const transformedGame = { ...game._doc }; // Clone les données du jeu
  transformedGame.description = game.description?.fr || game.description?.en;
  transformedGame.genres = game.genres?.fr || game.genres?.en;
  transformedGame.game_modes = game.game_modes?.fr || game.game_modes?.en;
  transformedGame.player_perspectives = game.player_perspectives?.fr || game.player_perspectives?.en;
  transformedGame.themes = game.themes?.fr || game.themes?.en;
  return transformedGame;
};

// Routes API

// Afficher tous les titres des jeux dans la console (au démarrage de l'API)
const logAllGameTitles = async () => {
  try {
    const games = await Game.find({}, { title: 1, _id: 0 });
    console.log("📋 Titres des jeux disponibles dans la base :");
    games.forEach((game, index) => console.log(`${index + 1}. ${game.title}`));
  } catch (error) {
    console.error("❌ Erreur lors de la récupération des jeux :", error.message);
  }
};

// Recherche des jeux par critères (pagination incluse)
app.get("/search_game", async (req, res) => {
  const {
    title,
    page_number = 1,
    genres,
    platforms,
    game_modes,
    player_perspectives,
    game_engines,
    themes,
  } = req.query;

  try {
    const maxGamesPerPage = 100;
    const skip = (page_number - 1) * maxGamesPerPage;

    const query = {};

    // Recherche par titre
    if (title) {
      query.title = { $regex: new RegExp(title, "i") }; // Insensible à la casse
    }

    // Recherche par genres (tous doivent correspondre)
    if (genres) {
      const genresArray = genres.split(",").map((g) => g.trim());
      query["genres.fr"] = { $all: genresArray };
    }

    // Recherche par plateformes (toutes doivent correspondre)
    if (platforms) {
      const platformsArray = platforms.split(",").map((p) => p.trim());
      query.platforms = { $all: platformsArray };
    }

    // Recherche par modes de jeu (tous doivent correspondre)
    if (game_modes) {
      const gameModesArray = game_modes.split(",").map((gm) => gm.trim());
      query["game_modes.fr"] = { $all: gameModesArray };
    }

    // Recherche par perspectives de joueur (toutes doivent correspondre)
    if (player_perspectives) {
      const perspectivesArray = player_perspectives.split(",").map((pp) => pp.trim());
      query["player_perspectives.fr"] = { $all: perspectivesArray };
    }

    // Recherche par moteurs de jeu (tous doivent correspondre)
    if (game_engines) {
      const enginesArray = game_engines.split(",").map((ge) => ge.trim());
      query.game_engines = { $all: enginesArray };
    }

    // Recherche par thèmes (tous doivent correspondre)
    if (themes) {
      const themesArray = themes.split(",").map((t) => t.trim());
      query["themes.fr"] = { $all: themesArray };
    }

    // Exécution de la requête avec pagination
    const games = await Game.find(query).skip(skip).limit(maxGamesPerPage);

    // Vérification des résultats
    if (!games.length) {
      return res.status(404).json({ error: "Aucun jeu trouvé pour les critères spécifiés." });
    }

    // Transformation des jeux pour le frontend
    const transformedGames = games.map(transformToFrench);
    res.status(200).json(transformedGames);
  } catch (error) {
    res.status(500).json({ error: `Erreur lors de la recherche des jeux : ${error.message}` });
  }
});

// Récupérer un jeu par ID
app.get("/game/:game_id", async (req, res) => {
  const { game_id } = req.params;

  try {
    const game = await Game.findOne({ game_id: Number(game_id) });
    if (!game) {
      return res.status(404).json({ error: "Jeu non trouvé" });
    }

    const transformedGame = transformToFrench(game);
    res.status(200).json(transformedGame);
  } catch (error) {
    res.status(500).json({ error: `Erreur lors de la récupération du jeu : ${error.message}` });
  }
});

// Récupérer les jeux les mieux notés par genre
app.get("/top_rated_games_by_genre", async (req, res) => {
  const { genre } = req.query;

  if (!genre) {
    return res.status(400).json({ error: "Le paramètre genre est requis." });
  }

  try {
    const games = await Game.find({ "genres.fr": genre }).sort({ added: -1 }).limit(10);
    if (!games.length) {
      return res.status(404).json({ error: `Aucun jeu trouvé pour le genre : ${genre}` });
    }

    const transformedGames = games.map(transformToFrench);
    res.status(200).json(transformedGames);
  } catch (error) {
    res.status(500).json({ error: `Erreur lors de la récupération des jeux par genre : ${error.message}` });
  }
});

// Récupérer les jeux les plus récents
app.get("/most_recent_games", async (req, res) => {
  const { page_number = 1 } = req.query;

  try {
    const maxGamesPerPage = 10;
    const skip = (page_number - 1) * maxGamesPerPage;

    const games = await Game.find().sort({ release_date: -1 }).skip(skip).limit(maxGamesPerPage);
    const transformedGames = games.map(transformToFrench);
    res.status(200).json(transformedGames);
  } catch (error) {
    res.status(500).json({ error: `Erreur lors de la récupération des jeux récents : ${error.message}` });
  }
});

// Démarrage du serveur uniquement après la connexion à MongoDB
const startServer = async () => {
  try {
    await mongoose.connect("mongodb://localhost:27017/gameLibrary", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connecté à MongoDB");

    app.listen(PORT, async () => {
      console.log(`🚀 Serveur API en cours d'exécution sur http://localhost:${PORT}`);
      await logAllGameTitles();
    });
  } catch (error) {
    console.error("❌ Erreur lors de la connexion à MongoDB :", error.message);
  }
};

// Démarrer le serveur
startServer();
