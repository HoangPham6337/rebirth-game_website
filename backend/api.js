const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");

// Configuration
const app = express();
const PORT = 5001;
const dbName = "gameLibrary";
const mongoURI = `mongodb://localhost:27017/${dbName}`;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Connexion à MongoDB
mongoose
  .connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ Connecté à MongoDB"))
  .catch((err) => console.error("❌ Erreur de connexion MongoDB:", err));

// Schéma pour les jeux
const gameSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: {
    en: String,
    fr: String,
  },
  platforms: [String],
  platform_logos: [
    {
      thumb: String,
      original: String,
    },
  ],
  genres: {
    en: [String],
    fr: [String],
  },
  cover: {
    thumb: String,
    original: String,
  },
  developers: [String],
  publishers: [String],
  artworks: [
    {
      thumb: String,
      original: String,
    },
  ],
  game_modes: {
    en: [String],
    fr: [String],
  },
  player_perspectives: {
    en: [String],
    fr: [String],
  },
  themes: {
    en: [String],
    fr: [String],
  },
  franchises: [String],
  dlcs: [String],
  game_engines: [String],
  videos: [String],
  release_date: Date,
  game_id: { type: Number, unique: true },
  added: { type: Number, default: 0 },
});

// Modèle pour les jeux
const Game = mongoose.model("Game", gameSchema);

/**
 * Fonction utilitaire pour transformer les données
 * Renvoie uniquement la version "fr" pour les champs multilingues
 */
const transformToFrench = (game) => {
  const transformedGame = { ...game._doc }; // Clone les données du jeu
  transformedGame.description = game.description?.fr || game.description?.en;
  transformedGame.genres = game.genres?.fr || game.genres?.en;
  transformedGame.game_modes = game.game_modes?.fr || game.game_modes?.en;
  transformedGame.player_perspectives =
    game.player_perspectives?.fr || game.player_perspectives?.en;
  transformedGame.themes = game.themes?.fr || game.themes?.en;
  return transformedGame;
};

/**
 * Routes REST basées sur `mongomock.js`
 */
app.get("/search_game", async (req, res) => {
    const { page_number = 1, title, genres, platforms, game_modes, player_perspectives, game_engines, themes, dlcs } = req.query;
  
    try {
      const maxGamesPerPage = 10;
      const skip = (page_number - 1) * maxGamesPerPage;
  
      const query = {};
  
      // Filtrage par titre
      if (title) {
        query.title = { $regex: title, $options: "i" }; // Insensible à la casse
      }
  
      // Ajoutez un log avant d'exécuter la requête
      console.log("Titre recherché :", title);
      console.log("Query générée :", query);
  
      const games = await Game.find(query).skip(skip).limit(maxGamesPerPage);
  
      console.log("Résultats bruts trouvés :", games);
  
      const transformedGames = games.map(transformToFrench);
  
      console.log("Résultats transformés :", transformedGames);
  
      res.status(200).json(transformedGames);
    } catch (error) {
      res.status(500).json({ error: `Erreur lors de la recherche des jeux : ${error.message}` });
    }
  });
  
  
  

// Récupérer les 10 jeux les plus ajoutés
app.get("/ten_most_added_games", async (req, res) => {
  try {
    const games = await Game.find().sort({ added: -1 }).limit(10);
    const transformedGames = games.map(transformToFrench);
    res.status(200).json(transformedGames);
  } catch (error) {
    res.status(500).json({ error: `Erreur lors de la récupération des jeux les plus ajoutés : ${error.message}` });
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
    res.status(200).json(transformToFrench(game));
  } catch (error) {
    res.status(500).json({ error: `Erreur lors de la récupération du jeu : ${error.message}` });
  }
});

// Récupérer les jeux par genre les mieux notés
app.get("/top_rated_games_by_genre", async (req, res) => {
  const { genre } = req.query;

  if (!genre) {
    return res.status(400).json({ error: "Le paramètre genre est requis." });
  }

  try {
    const games = await Game.find({ "genres.fr": genre }).sort({ added: -1 }).limit(10);
    const transformedGames = games.map(transformToFrench);
    res.status(200).json(transformedGames);
  } catch (error) {
    res.status(500).json({ error: `Erreur lors de la récupération des jeux par genre : ${error.message}` });
  }
});

// Récupérer les jeux les plus récents
app.get("/most_recent_games", async (req, res) => {
  const { genre, page_number = 1 } = req.query;

  try {
    const maxGamesPerPage = 10;
    const skip = (page_number - 1) * maxGamesPerPage;

    const query = genre ? { "genres.fr": genre } : {};

    const games = await Game.find(query).sort({ release_date: -1 }).skip(skip).limit(maxGamesPerPage);
    const transformedGames = games.map(transformToFrench);
    res.status(200).json(transformedGames);
  } catch (error) {
    res.status(500).json({ error: `Erreur lors de la récupération des jeux récents : ${error.message}` });
  }
});

// Vérifier si un jeu existe
app.get("/check_game_exist/:game_id", async (req, res) => {
  const { game_id } = req.params;

  try {
    const gameExists = await Game.exists({ game_id: Number(game_id) });
    res.status(200).json({ exists: !!gameExists });
  } catch (error) {
    res.status(500).json({ error: `Erreur lors de la vérification du jeu : ${error.message}` });
  }
});

// Ajouter un jeu
app.post("/add_game", async (req, res) => {
  try {
    const game = new Game(req.body);
    await game.save();
    res.status(201).json({ message: "Jeu ajouté avec succès", game });
  } catch (error) {
    res.status(500).json({ error: `Erreur lors de l'ajout du jeu : ${error.message}` });
  }
});
// Écouter sur le port défini
app.listen(PORT, async () => {
    console.log(`🚀 Serveur API en cours d'exécution sur http://localhost:${PORT}`);
    
    // Afficher tous les noms des jeux dans la console
    try {
      const games = await Game.find({}, { title: 1, _id: 0 }); // Récupère uniquement les noms des jeux
      console.log("📋 Liste des jeux dans la base de données :");
      games.forEach((game, index) => {
        console.log(`${index + 1}. ${game.title}`);
      });
    } catch (error) {
      console.error("❌ Erreur lors de la récupération des jeux :", error.message);
    }
app.get("/debug_all_games", async (req, res) => {
        try {
          const games = await Game.find({});
          console.log("Liste complète des jeux dans la base :", games.map((g) => g.title));
          res.status(200).json(games);
        } catch (error) {
          res.status(500).json({ error: `Erreur lors de la récupération des jeux : ${error.message}` });
        }
      });
      
  });
