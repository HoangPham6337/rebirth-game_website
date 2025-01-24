const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const useragent = require('useragent');
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');
const Game = require("./models/Game");
const User = require('./models/User.js')
require('dotenv').config({ path: '/home/rds/Desktop/rebirth/backend/secret_keys.env' });


const checkIfEmailIsValid = (email) => {
    if (!email) throw new ReferenceError("Missing argument.");
    if (typeof email !== "string") throw new TypeError("Argument has wrong type.");

    const emailRegex = /^(?=.{1,100}$)(?=.{1,64}@)[a-zA-Z0-9](?!.*\.\.)[a-zA-Z0-9._%+-]{0,62}@[a-zA-Z0-9-]{1,35}\.[a-zA-Z]{2,6}$/;

    try {
        return emailRegex.test(email);
    } catch(e) {
        throw e;
    }
}

 const checkIfUserNameIsValid = (username) => {
    if (!username) throw new ReferenceError("Missing argument.");
    if (typeof username !== "string") throw new TypeError("Argument has wrong type.");

    const usernameRegex = /^(?=.{7,35}$)(?!.*--)(?!.*([a-zA-Z])\1\1)[a-zA-Z0-9](?!.*-$)[a-zA-Z0-9-]*[a-zA-Z0-9]$/;

    try {
        return usernameRegex.test(username);
    } catch(e) {
        throw e;
    }
}

 const checkIfPassIsValid = (password) => {
    if (!password) throw new ReferenceError("Missing argument.");
    if (typeof password !== "string") throw new TypeError("Argument has wrong type.");

    const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&\s])((?!\s\s).){8,128}$/;

    try {
        return passRegex.test(password);
    } catch(e) {
        throw e;
    }

}

 const hashPassword = async (password) => {
    if (!password) throw new ReferenceError("Missing argument.");
    if (typeof password !== "string") throw new TypeError("Argument has wrong type.");

    try{
        const saltRounds=10; // Nb de tours pour gen le sel (plus il est élévé, plus c'est sécurisé).
        const hashPassword = await bcrypt.hash(password, saltRounds);
        return hashPassword

    } catch(e){
        return e;
    }
    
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
                $all: value.split(",").map((v) => new RegExp(v.trim(), "i")),
              };
            }
            // Gérer les filtres simples (inclut maintenant "platforms")
            else if (simpleFilters.includes(key)) {
              dbQuery[key] = {
                $all: value.split(",").map((v) => new RegExp(v.trim(), "i")),
              };
            }
            // Gérer les titres avec regex
            else if (key === "title") {
              dbQuery[key] = { $regex: new RegExp(value, "i") };
            }
          }
        });
  
        const totalResults = await Game.countDocuments(dbQuery);
  
        if (skip >= totalResults) {
          return resolve([]);
        }
  
        const games = await Game.find(dbQuery).skip(skip).limit(maxGamesPerPage);
  
        resolve(games.map(apiFunctions.transformToFrench));
      } catch (error) {
        reject(error);
      }
    });
  },
   
  


  getGameById: (game_id) => {
    return new Promise(async (resolve, reject) => {
      try {
        const game = await Game.findOne({ game_id: Number(game_id) });
        if (!game) {
          return reject(new Error("Jeu non trouvé"));
        }
        resolve(apiFunctions.transformToFrench(game));
      } catch (error) {
        reject(error);
      }
    });
  },

  getTopRatedByField: (field, value, lang) => {
    return new Promise(async (resolve, reject) => {
      const fieldWithLanguage = ["genres", "game_modes", "themes_modes"];

      const filter = fieldWithLanguage.includes(field) && lang ? { [`${field}.${lang}`] : value} : { [field]: value };
      
      try {
        const games = await Game.find(filter).sort({ added: -1 }).limit(10);
        if (!games.length) {
          return reject(new Error(`Aucun jeu trouvé pour le champ : ${field}`));
        }
        resolve(games.map(apiFunctions.transformToFrench));
      } catch (error) {
        reject(error);
      }
    });
  },

  getTopRatedGamesByGenre: (genre) => {
    return new Promise(async (resolve, reject) => {
      try {
        const games = await Game.find({ "genres.fr": { $regex: genre, $options: "i" } })
          .sort({ total_rating: -1 })
          .limit(10);
        if (!games.length) {
          return reject(new Error(`Aucun jeu trouvé pour le genre : ${genre}`));
        }
        resolve(games.map(apiFunctions.transformToFrench));
      } catch (error) {
        reject(error);
      }
    });
  },

  getTopRatedByPublisher: (publisher) => {
    return new Promise(async (resolve, reject) => {
      try {
        const games = await Game.find({ publishers: { $regex: publisher, $options: "i" } })
          .sort({ total_rating: -1 })
          .limit(10);
        if (!games.length) {
          return reject(new Error(`Aucun jeu trouvé pour l'éditeur : ${publisher}`));
        }
        resolve(games.map(apiFunctions.transformToFrench));
      } catch (error) {
        reject(error);
      }
    });
  },

  getTopRatedByPlatform: (platform) => {
    return new Promise(async (resolve, reject) => {
      try {
        const games = await Game.find({ platforms: { $regex: platform, $options: "i" } })
          .sort({ total_rating: -1 })
          .limit(10);
        if (!games.length) {
          return reject(new Error(`Aucun jeu trouvé pour la plateforme : ${platform}`));
        }
        resolve(games.map(apiFunctions.transformToFrench));
      } catch (error) {
        reject(error);
      }
    });
  },

  getTopRatedByGameMode: (game_mode) => {
    return new Promise(async (resolve, reject) => {
      try {
        const games = await Game.find({ "game_modes.fr": { $regex: game_mode, $options: "i" } })
          .sort({ total_rating: -1 })
          .limit(10);
        if (!games.length) {
          return reject(new Error(`Aucun jeu trouvé pour le mode de jeu : ${game_mode}`));
        }
        resolve(games.map(apiFunctions.transformToFrench));
      } catch (error) {
        reject(error);
      }
    });
  },

  getTopRatedByGameEngine: (game_engine) => {
    return new Promise(async (resolve, reject) => {
      try {
        const games = await Game.find({ game_engines: { $regex: game_engine, $options: "i" } })
          .sort({ total_rating: -1 })
          .limit(10);
        if (!games.length) {
          return reject(new Error(`Aucun jeu trouvé pour le moteur de jeu : ${game_engine}`));
        }
        resolve(games.map(apiFunctions.transformToFrench));
      } catch (error) {
        reject(error);
      }
    });
  },

  getTopRatedByDeveloper: (developer) => {
    return new Promise(async (resolve, reject) => {
      try {
        const games = await Game.find({ developers: { $regex: developer, $options: "i" } })
          .sort({ total_rating: -1 })
          .limit(10);

        if (!games.length) {
          return reject(new Error(`Aucun jeu trouvé pour le studio développeur : ${developer}`));
        }
        resolve(games.map(apiFunctions.transformToFrench));
      } catch (error) {
        reject(error);
      }
    });
  },

  getTopRatedByTheme: (theme) => {
    return new Promise(async (resolve, reject) => {
      try {
        const games = await Game.find({ "themes.fr": { $regex: theme, $options: "i" } })
          .sort({ total_rating: -1 })
          .limit(10);
        if (!games.length) {
          return reject(new Error(`Aucun jeu trouvé pour le thème : ${theme}`));
        }
        resolve(games.map(apiFunctions.transformToFrench));
      } catch (error) {
        reject(error);
      }
    });
  },

  getMostRecentGames: (page_number = 1) => {
    return new Promise(async (resolve, reject) => {
      try {
        const maxGamesPerPage = 10;
        const skip = (page_number - 1) * maxGamesPerPage;

        const games = await Game.find()
          .sort({ release_date: -1 })
          .skip(skip)
          .limit(maxGamesPerPage);
        resolve(games.map(apiFunctions.transformToFrench));
      } catch (error) {
        reject(error);
      }
    });
  },
  
    getTopRatedByField: (field, value, lang) => {
      return new Promise(async (resolve, reject) => {
        const fieldWithLanguage = ["genres", "game_modes", "themes_modes"];
  
        const filter = fieldWithLanguage.includes(field) && lang ? { [`${field}.${lang}`] : value} : { [field]: value };
        
        try {
          const games = await Game.find(filter).sort({ added: -1 }).limit(10);
          if (!games.length) {
            return reject(new Error(`Aucun jeu trouvé pour le champ : ${field}`));
          }
          resolve(games.map(apiFunctions.transformToFrench));
        } catch (error) {
          reject(error);
        }
      });
    },
  

    processLogin: async (user_email, user_pass, req) => {
      if (!user_email) {
        throw new Error("No Email has been specified.");
      }

      if (!user_pass) {
          throw new Error("No password has been specified.");
      }
  
      try {
          const user = await User.findOne({ email: user_email }).select({ user_id: 1, pass: 1, profile_picture: 1, email: 1});
          if (!user) {
              throw new Error("The data entered did not allow you to be authenticated.");
          }
  
          const isMatch = await bcrypt.compare(user_pass, user.pass);
          if (!isMatch) {
              throw new Error("The data entered did not allow you to be authenticated.");
          }
  
          const accessToken = jwt.sign(
              {
                  user_id: user.user_id,
                  user_email: user.email,
                  photoprofil: user.profile_picture,
              },
              process.env.ACCES_JWT_SECRET,
              { expiresIn: '15m', algorithm: 'HS256' }
          );
  
          const refreshToken = jwt.sign({
            user_id: user.user_id 
            },
            process.env.REFRESH_JWT_SECRET, 
            {
              expiresIn: '5d',
              algorithm: 'HS256',
            }
          );
  
  
  
          return { accessToken, refreshToken };
      } catch(e) {
          throw e;
      }
    
    },

    getUser: async (user_id) => {
      if (!user_id) throw new ReferenceError("No User Id specified.");

      return await User.findOne({ user_id }).select({
        user_id: 1,
        username: 1, 
        email: 1, 
        profile_picture: 1});

    }
    
  };

  console.log("KEY AccesToken", process.env.ACCES_JWT_SECRET);
  console.log("Key RefreshToken",process.env.REFRESH_JWT_SECRET);
  module.exports = apiFunctions;