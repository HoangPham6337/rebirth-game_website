const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const useragent = require('useragent');
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');
const Game = require("./models/Game");
const User = require('./models/User.js')
require('dotenv').config({ path: '/home/rds/Desktop/rebirth/backend/secret_keys.env' });


const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "gameverse.service@gmail.com",
    pass: process.env.EMAIL_PASS
  }
})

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

  searchGames: (query, page_number = 1) => {
    return new Promise(async (resolve, reject) => {
      try {
        const maxGamesPerPage = 100;
        const skip = (page_number - 1) * maxGamesPerPage;

        const dbQuery = {};

        if (query.title) {
          dbQuery.title = { $regex: new RegExp(query.title, "i") };
        }
        if (query.genres) {
          dbQuery["genres.fr"] = { $all: query.genres.split(",").map((g) => g.trim()) };
        }
        if (query.platforms) {
          dbQuery.platforms = { $all: query.platforms.split(",").map((p) => p.trim()) };
        }
        if (query.game_modes) {
          dbQuery["game_modes.fr"] = { $all: query.game_modes.split(",").map((gm) => gm.trim()) };
        }
        if (query.player_perspectives) {
          dbQuery["player_perspectives.fr"] = { $all: query.player_perspectives.split(",").map((pp) => pp.trim()) };
        }
        if (query.game_engines) {
          dbQuery.game_engines = { $all: query.game_engines.split(",").map((ge) => ge.trim()) };
        }
        if (query.themes) {
          dbQuery["themes.fr"] = { $all: query.themes.split(",").map((t) => t.trim()) };
        }

        const games = await Game.find(dbQuery).skip(skip).limit(maxGamesPerPage);

        if (!games.length) {
          return reject(new Error("Aucun jeu trouvé pour les critères spécifiés."));
        }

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

  getTopRatedGamesByGenre: (genre) => {
    return new Promise(async (resolve, reject) => {
      try {
        const games = await Game.find({ "genres.fr": genre }).sort({ added: -1 }).limit(10);
        if (!games.length) {
          return reject(new Error(`Aucun jeu trouvé pour le genre : ${genre}`));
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

        const games = await Game.find().sort({ release_date: -1 }).skip(skip).limit(maxGamesPerPage);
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

  processLogin: async (user_email, user_pass, req) => {
    if (!user_email) {
      throw new Error("No Email has been specified.");
    }

    if (!user_pass) {
        throw new Error("No password has been specified.");
    }

    try {
        const user = await User.findOne({ email: user_email }).select({ user_id: 1, pass: 1, username: 1, email: 1, createdAt: 1, registrationToken: 1});

        if (!user) {
            throw new Error("The data entered did not allow you to be authenticated.");
        }

        if (user.registrationToken) {
          throw new Error("The account is not activated.");
        }

        const isMatch = await bcrypt.compare(user_pass, user.pass);
        if (!isMatch) {
            throw new Error("The data entered did not allow you to be authenticated.");
        }

        const createdAtDate = new Date(user.createdAt);

        const accessToken = jwt.sign(
            {
                user_id: user.user_id,
                username: user.username,
                email: user.email,
                createdAt: new Intl.DateTimeFormat('en-US').format(createdAtDate),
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

  logoutProcess: async (refreshToken, accessToken, req) => {
    if (!refreshToken || !accessToken) throw new ReferenceError('Both refreshToken and accessToken are required.');
    if(typeof refreshToken !== "string" || typeof accessToken !== "string") throw new TypeError('Wrong type arguments.');

    if (!req.headers['user-agent']) throw new Error("User-Agent header is missing.");
      
    if (!req.user) throw new ReferenceError("User infos are missing.");

    const user = req.user;
      
    try {
      const agent = useragent.parse(req.headers['user-agent']);

      const tokens = [
        {
          token: accessToken,
          type:"access",
          user_id: user.user_id,
          createdAt: new Date(),
          expiredAt: new Date(Date.now() + 15 * 60 * 1000), // Expires in 15 minutes
          ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
          deviceInfo: agent.device,
          isRevoked: false,
          revokedAt: null,
        },

        {
          token: refreshToken,
          type:"refresh",
          user_id:  user.user_id,
          createdAt: new Date(),
          expiredAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // Expires in 5 days
          ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
          deviceInfo: agent.device,
          isRevoked: false,
          revokedAt: null,
        }

      ]
      
      const updatedUser = await User.findOneAndUpdate(
        { user_id: user.user_id },
        { $push: { tokens: {$each: tokens } } },
        { new: true, upsert: false }
      )

      if (!updatedUser) {
        throw new Error("User not found or update failed.", updatedUser);
      }

    } catch (e) {
      throw new Error(` An error has occured: ${e.message}`);
    }

       
    // have to return InsertMany value
    return { message: 'Successful disconnection', removeAccessToken: true };
},
  changePassword: async (user_email, new_password) => {

    if (!user_email || !new_password) throw new Error("Arguments missing.");

    try {
        // Search the user in the database
        const user = await User.findOne({ email: user_email }).select({ pass: 1});
        if (!user) {
            throw  new Error("No user was found with the specified email address.");
        }

        // Check the compliance of the password
        if (!checkIfPassIsValid(new_password)) {
            throw new Error("The password must contain at least 8 characters, 1 uppercase letter, and one special character.");
        }

        // Check if the new password is different from the old one
        const isSamePassword = await bcrypt.compare(new_password, user.pass);
        if (isSamePassword) {
            throw  new Error("The new password must be different from the old one.");
        }

        // Hash the new password
        const hashedPassword = await hashPassword(new_password);

        // Update the user's password in the database
        await User.updateOne(
          { email: user_email },
          { $set: { pass: hashedPassword } } 
        );
        
        return {message: "The password has been changed successfully.", removeAccessToken: true, redirectUrl:'/login'};
    } catch (e) {
      throw new Error(` An error has occured: ${e.message}`);
    }
  }
,
  delUser: async (user_id, attempt_pass) => {
  // Validate the input parameters
    try {
        if (!user_id) {
            throw new Error("No user id specified.");
        }
        if (!attempt_pass) {
            throw new Error("No password specified.");
        }
        if (attempt_pass.length > 128) {
            throw new Error("The information provided is incorrect.");
        }


        // Retrieve the user from the database
        const user = await User.findOne({ user_id }).select({ pass: 1 });
        if (!user) {
            throw new Error("No user has been found.");
        }

        // Compare the provided password with the stored password
        const isSamePassword = await bcrypt.compare(attempt_pass, user.pass);
        if (!isSamePassword) {
            throw new Error("The information provided is incorrect.");
        }

        // Delete the user from the database
        return await User.deleteOne({ user_id });
    } catch(e) {
          throw new Error(`An error has occured: ${e.message}`);
    }
  },

  addUser: async (user_email, user_pass, user_username, token) => {
    if (!user_email || !user_pass || !user_username || !token) throw new Error("missing arguments.");
    if (typeof user_email !== "string" || typeof user_pass !== "string" || typeof user_username !== "string") throw new Error("Wrong type arguments.");

    try {

        // Check if email / pass / username are valid.
        if (!checkIfEmailIsValid(user_email)) throw new Error('Invalid email.');
        if (!checkIfPassIsValid(user_pass)) throw new Error('Invalid password.');
        if (!checkIfUserNameIsValid(user_username)) throw new Error('Invalid username.');

        // Check if email or  username is already taken.
        const  existingUser = await User.findOne({
          $or: [
            { email: user_email },
            { username: user_username }
          ]  
        }).select({ email: 1, username: 1});

        if (existingUser) {
          if (existingUser.email === user_email) {
            throw new Error('Email already taken.');

          } else {
            throw new Error(`Username already taken.`);
          }
        }

        const hashPass= await hashPassword(user_pass);

        const response = await User.create({ email:user_email, pass:hashPass, username:user_username, registrationToken: token });
        return response
    } catch (e) {
        throw new Error(`An error has occured: ${e.message}`);
    }
}
, 

sendFinalisationMail: async (to, token) => {

  if (!to || !token) throw new Error('Token or recipient is missing.');
  
  const html = `
    <p>Hey !!!</p>
    <p>Merci de t’être inscrit sur <strong>GameVerse</strong>, le paradis des gamers 🎉 !</p>
    <p>Pour finaliser ton inscription et rejoindre notre communauté, clique sur le bouton ci-dessous :</p>
    <p><a href="http://localhost:3000/login?token=${token}" style="padding: 10px 20px; color: white; background-color: #007bff; text-decoration: none; border-radius: 5px;">Valider mon inscription</a></p>
    <p><strong>⚠️ Attention :</strong> Tu as 3 jours pour valider ton inscription. Après ce délai, ton inscription sera annulée et tu devras recommencer.</p>
    <p>Si tu n’as pas demandé cette inscription, ignore simplement cet e-mail.</p>
    <p>Merci de faire partie de l’aventure GameVerse 🎮 !</p>
    <p>À très bientôt,<br>L’équipe <strong>GameVerse</strong></p>
    <br>
    <p style="text-align: center; color:black">
      <img src="https://i.imgur.com/p0XpO6K.png" alt="Bannière GameVerse" style="max-width: 100%; height: auto; border-radius: 8px;">
    </p>
  `
  const mailOptions = {
    from: "gameverse.service@gmail.com",
    to,
    subject: "GameVerse finaliser ton inscription.",
    html
  }

  try {
    await transporter.sendMail(mailOptions);
    return "Email sended.";
  } catch (e) {
    throw new Error(`An error has occured: ${e.message}`);
  }
},

finalizeRegistration: async (registrationToken) => {
  if (!registrationToken) throw new Error('Token is missing.');

  try {
    const updateUser = await User.findOneAndUpdate(
      { registrationToken },
      { $unset: { registrationToken: "" }},
      { new: true }
    );

    if (!updateUser) throw new Error('User not found.');

    return "Inscription finalisé.";
  } catch (e) {
    throw new Error(`An error has occured: ${e.message}`);
  }
},




  getUser: async (user_id) => {
    if (!user_id) throw new ReferenceError("No User Id specified.");

    return await User.findOne({ user_id }).select({
      user_id: 1,
      username: 1, 
      email: 1, 
      profile_picture: 1,
      bio: 1,
      createdAt: 1
    });

  }
    
  };


  module.exports = apiFunctions;