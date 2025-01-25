const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const mongoose = require("mongoose");
const Game = require("./models/Game");
const Filters = require("./models/filters");

// Configuration
const app = express();
const PORT = 5001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Fonction pour échapper les caractères spéciaux dans une regex
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Objet regroupant les fonctions API
const apiFunctions = {
  transformToFrench: (game) => {
    const transformedGame = { ...game._doc };

    // Formater la date de sortie
    if (transformedGame.release_date) {
      transformedGame.release_date = new Date(transformedGame.release_date).toISOString().split("T")[0];
    }

    transformedGame.description = game.description?.fr || game.description?.en;
    transformedGame.genres = game.genres?.fr || game.genres?.en;
    transformedGame.game_modes = game.game_modes?.fr || game.game_modes?.en;
    transformedGame.player_perspectives = game.player_perspectives?.fr || game.player_perspectives?.en;
    transformedGame.themes = game.themes?.fr || game.themes?.en;
    return transformedGame;
  },

  getFilters: async () => {
    try {
      const filters = await Filters.findOne({});
      if (!filters) {
        throw new Error("Filtres non trouvés");
      }
      return filters;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des filtres : ${error.message}`);
    }
  },

  searchGames: (query, page_number = 1) => {
    return new Promise(async (resolve, reject) => {
      try {
        const maxGamesPerPage = 9;
        const skip = (page_number - 1) * maxGamesPerPage;

        const dbQuery = {};
        const queryWithLanguage = ["genres", "game_modes", "player_perspectives", "themes"];
        const simpleFilters = ["developers", "publishers", "game_engines", "platforms"];

        Object.keys(query).forEach((key) => {
          const value = query[key]?.trim(); // Supprime les espaces inutiles et vérifie si vide
          if (value && key !== "page_number") {
            // Gérer les filtres avec une structure multilingue
            if (queryWithLanguage.includes(key)) {
              dbQuery[`${key}.fr`] = {
                $all: value.split(",").map((v) => new RegExp(escapeRegExp(v.trim()), "i")),
              };
            }
            // Gérer les filtres simples
            else if (simpleFilters.includes(key)) {
              dbQuery[key] = {
                $all: value.split(",").map((v) => new RegExp(escapeRegExp(v.trim()), "i")),
              };
            }
            // Gérer les titres avec regex
            else if (key === "title") {
              dbQuery[key] = { $regex: new RegExp(escapeRegExp(value), "i") };
            }
          }
        });

        const totalResults = await Game.countDocuments(dbQuery);

        if (skip >= totalResults) {
          return resolve([]);
        }

        // Mesurer le temps MongoDB
        const startMongoTime = Date.now();
        const games = await Game.find(dbQuery).skip(skip).limit(maxGamesPerPage);
        const mongoDuration = Date.now() - startMongoTime;

        // Mesurer le temps de traitement
        const startProcessingTime = Date.now();
        const transformedGames = games.map(apiFunctions.transformToFrench);
        const processingDuration = Date.now() - startProcessingTime;

        console.log(`⏱️ Temps de recherche MongoDB : ${mongoDuration} ms`);
        console.log(`⏱️ Temps de traitement côté serveur : ${processingDuration} ms`);
        console.log(`⏱️ Temps total de la requête : ${mongoDuration + processingDuration} ms`);

        resolve(transformedGames);
      } catch (error) {
        reject(error);
      }
    });
  },

  getGameById: async (game_id) => {
    try {
      const game = await Game.findOne({ game_id: Number(game_id) });
      if (!game) {
        throw new Error("Jeu non trouvé");
      }
      return apiFunctions.transformToFrench(game);
    } catch (error) {
      throw new Error(`Erreur lors de la récupération du jeu : ${error.message}`);
    }
  },

  getAutocomplete: async (query, limit = 10) => {
    try {
      if (!query || typeof query !== "string") {
        throw new Error("Le paramètre 'query' doit être une chaîne de caractères non vide.");
      }
  
      // La regex utilise "^" pour correspondre uniquement aux chaînes qui commencent par la requête
      const regex = new RegExp(`^${escapeRegExp(query.trim())}`, "i");
      const suggestions = await Game.find({
        $or: [
          { title: { $regex: regex } },
          { developers: { $regex: regex } },
          { publishers: { $regex: regex } },
        ],
      })
        .limit(Number(limit))
        .select("title developers publishers -_id");
  
      return suggestions.length > 0 ? suggestions : [];
    } catch (error) {
      throw new Error(`Erreur lors de l'autocomplétion : ${error.message}`);
    }
  },
  
  
  
  getTopRatedByField: async (field, value, lang) => {
    const fieldWithLanguage = ["genres", "game_modes", "themes"];
    const filter = fieldWithLanguage.includes(field) && lang
      ? { [`${field}.${lang}`]: { $regex: new RegExp(escapeRegExp(value), "i") } }
      : { [field]: { $regex: new RegExp(escapeRegExp(value), "i") } };

    try {
      const games = await Game.find(filter).sort({ added: -1 }).limit(10);
      if (!games.length) {
        throw new Error(`Aucun jeu trouvé pour le champ : ${field} avec la valeur : ${value}`);
      }
      return games.map(apiFunctions.transformToFrench);
    } catch (error) {
      console.error(`Erreur dans getTopRatedByField: ${error.message}`);
      throw error;
    }
  },
};

// Routes API
app.get("/autocomplete", async (req, res) => {
  const { query, limit = 10 } = req.query;

  if (!query || typeof query !== "string" || query.trim() === "") {
    return res
      .status(400)
      .json({ error: "Le paramètre 'query' est requis et doit être une chaîne de caractères non vide." });
  }

  try {
    const suggestions = await apiFunctions.getAutocomplete(query, limit);
    res.status(200).json(suggestions);
  } catch (error) {
    console.error(`Erreur lors de l'autocomplétion : ${error.message}`);
    res.status(500).json({ error: "Erreur interne du serveur." });
  }
});



app.get("/top_rated_by_field", async (req, res) => {
  const { field, value, lang = "fr" } = req.query;

  if (!field || !value) {
    return res.status(400).json({ error: "Les paramètres 'field' et 'value' sont requis." });
  }

  try {
    const games = await apiFunctions.getTopRatedByField(field, value, lang);
    res.status(200).json(games);
  } catch (error) {
    console.error(`Erreur lors de la récupération des jeux pour ${field}=${value}:`, error);
    res.status(500).json({ error: error.message || "Erreur interne du serveur" });
  }
});

app.get("/filters", async (req, res) => {
  try {
    const filters = await apiFunctions.getFilters();
    res.status(200).json(filters);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.get("/autocomplete", async (req, res) => {
  const { query, limit = 10 } = req.query;

  if (!query || query.trim() === "") {
    return res.status(400).json({ error: "Le paramètre 'query' est requis." });
  }

  try {
    const suggestions = await apiFunctions.getAutocomplete(query, limit);
    res.status(200).json(suggestions || []); // Toujours retourner un tableau
  } catch (error) {
    console.error(`Erreur lors de l'autocomplétion : ${error.message}`);
    res.status(500).json({ error: "Erreur interne du serveur." });
  }
});

app.get("/search_game", async (req, res) => {
  try {
    const games = await apiFunctions.searchGames(req.query, req.query.page_number);
    res.status(200).json(games);
  } catch (error) {
    res.status(500).json({ error: `Erreur lors de la recherche des jeux : ${error.message}` });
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

    app.listen(PORT, () => {
      console.log(`🚀 Serveur API en cours d'exécution sur http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Erreur lors de la connexion à MongoDB :", error.message);
  }
};

// Démarrer le serveur
startServer();
