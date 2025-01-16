import express from 'express';
import cors from 'cors';
// import mongoose, { mongo } from 'mongoose';
import mongomock from './mongomock.js'; // Database mocké.
import jwt from 'jsonwebtoken';
import crypto from 'crypto-js';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import cookieParser from 'cookie-parser'; 
import nodemailer from 'nodemailer';
import useragent from 'useragent';
import mongoose from 'mongoose';


mongoose.connect("mongodb://127.0.0.1:27017/gameverse", { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("Successfully connected to MongoDB!"))
  .catch(err => console.error("Connection error to MongoDB:", err));

  const tokenSchema = new mongoose.Schema({
    token: { type: String, required: true },
    type: { type: String, enum: ['access', 'refresh'], required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, default: Date.now },
    expiredAt: { type: Date },
    isRevoked: { type: Boolean, default: false },
    revokedAt: { type: Date, default: null },
    ipAddress: { type: String },
    deviceInfo: { type: String },
  });
  
  const TokensCollection = mongoose.model('Tokens', tokenSchema);

const app = express();

//  Load the environment file containing the secret keys.
dotenv.config({ path: '/home/rds/Desktop/rebirth/mygamelist/server/secret_keys.env' }); // Didn't work with a relative path, so you'll have to adapt it to your system.

app.use(express.json()); // to analyze JSON queries.

// Configuration Cors
const corsOptions = {
    origin: 'http://localhost:3000', // L'origine exacte à autoriser.
    credentials: true, // Autorise l'envoi des cookies et des credentials.
    allowedHeaders:['Content-Type', 'Authorization'] //En-têtes autorisés.
  };

  app.use(cors(corsOptions));

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(process.env.COOKIE_SECRET)); // Facilite l'accès aux cookies.

// JWT Config
const options = {
    expiresIn: '15m',  // Expiration du token (15 minutes).
    algorithm: 'HS256'      // L'algorithme de signature à utiliser (ici HMAC avec SHA-256).
    
};


const checkIfEmailIsValid = (email) => {
    const emailRegex = /^(?=.{1,55}$)[a-zA-Z0-9](?!.*\.\.)[a-zA-Z0-9._%+-]{0,62}@[a-zA-Z0-9.-]{1,63}\.[a-zA-Z]{2,6}$/;

    return emailRegex.test(email);
}

const checkIfUserNameIsValid = (username) => {
    const usernameRegex = /^(?=.{7,25}$)(?!.*--)(?!.*([a-zA-Z])\1\1)[a-zA-Z0-9](?!.*-$)[a-zA-Z0-9-]*[a-zA-Z0-9]$/;

    return usernameRegex.test(username);
}

const checkIfPassIsValid = (password) => {
    if (password.trim() === "") return false;

    const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&\s])((?!\s\s).){8,128}$/;

    return passRegex.test(password);

}

const hashPassword = async (password) => {
    try{
        const saltRounds=10; // Nb de tours pour gen le sel (plus il est élévé, plus c'est sécurisé).
        const hashPassword = await bcrypt.hash(password, saltRounds);
        return hashPassword

    } catch(e){
        return e;
    }
    
}
// Check the validity of the accessToken
const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    // Check for the presence of the Authorization header.
    if (!authHeader){
        return res.status(401).json({ message: `Unauthorized: The request does not contain an Authorization header.` }); // Returns a response with a 401 status and a non-authorization message.
    }

    // Extract the accesToken.
    const accessToken = authHeader.split(' ')[1];

    try {
        // Check and decoded the accesToken
        const decoded_data = jwt.verify(accessToken, process.env.ACCES_JWT_SECRET);
        
        // Add the user's datas in the request
        req.user =  decoded_data;
        next(); // Goes to the next middleware or route.
    } catch (e) {
        if (e.name === 'TokenExpiredError' || e.name === 'JsonWebTokenError') {
            return refreshAccesToken(req, res, next); // Call the refreshing middleware.
        } else {
            return res.status(401).json({ message: 'invalid Token', redirectUrl: '/login'});
        }
    }
    
    
}

const refreshAccesToken = (req, res, next) => {
    const refreshToken = req.signedCookies.refreshToken;
    
    if (refreshToken) {
        jwt.verify(refreshToken, process.env.REFRESH_JWT_SECRET, (error, decoded) => {
            if (error) {
                return res.status(401).json({message:'Invalid refreshToken',redirectUrl: '/login'});  
            } else {
                const newAccessToken = jwt.sign({
                    ...req.user, // Retrieve data from the old accessToken.
                    "csrf_token":crypto.lib.WordArray.random(32).toString(crypto.enc.Hex)
                }, process.env.ACCES_JWT_SECRET, options);

                req.newAccesToken = newAccessToken;
            }
        });
        next();
    } else {
        res.status(401).json({ message:'Refresh Token missing.' ,redirectUrl: '/login', removeAccessToken:true}); 
    }
}

const checkIfTokenRevoked = async (req, res, next) => {
    const accessToken = req.headers.authorization.split(" ")[1];
    const refreshToken = req.signedCookies.refreshToken;

    if (accessToken && refreshToken) {
        try {
            const accessTokenIsRevoked = await TokensCollection.findOne({token: accessToken, isRevoked: true});
            const refreshTokenIsRevoked = await TokensCollection.findOne({token: refreshToken, isRevoked: true});

            if (accessTokenIsRevoked || refreshTokenIsRevoked) {
                return res.status(401).json({message:`Unauthorized: acces or refresh token are revoked.`});
            }

            next();
        } catch(e) {
            return res.status(500).json({message:`problem encountered during operation.`});
        }
        
    } else {
        return res.status(401).json({message:`Unauthorized: one or several tokens token are missing .`});
    }

}

// const authRequiredRoutes = ['/mygamelist', '/profile', '/settings'];                                    Probablement plus utilisé

// const checkAuthorization = (req, res, next) => {
//     if (authRequiredRoutes.includes(req.originalUrl) && !req.user) {
//         return res.status(401).json({ message: 'Unauthorized: accès interdit.' });
//     }
//     next();
// }

const checkCommentCompliance = (req, res, next) => {
    const comment = req.body.comment_content;

    // Check that the comment_content parameter has been specified
    if (!comment) return res.status(400).json({ message: 'No comment specified.', status: 400, timestamp: new Date().toString() });

    // Check that the comment does not exceed 1000 characters
    if (comment.length > 1000) return res.status(400).json({ message: 'The comment exceed thousand characters.', status: 400, timestamp: new Date().toString() });

    // Check that the comment is not an forbidden word (Collection of banwords ?)

    next(); // Go to the next path
}


// Configuration du transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER, // Mail
        pass: process.env.EMAIL_PASS, // MDP d'application
    }
});

export const sendRecoveryMail = (to, text) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to, 
        subject:"MangaVerse procédure de récupération de mot de passe.",
        text,
    };

    return transporter.sendMail(mailOptions);
}



app.get('/search_game', (req,res)=>{
    const {title, platforms, genres, developers, publishers, game_modes, themes} = req.query;

    const game_id = Number(req.query.game_id);
    const page_number = Number(req.query.page_number) || 1;
    

    const params_to_verify = { title, game_id, platforms, genres, developers, publishers, game_modes, themes }; // Filtres à vérifier.

    const filters={}; // Filtres qui vont être utilisés.

    Object.entries(params_to_verify).forEach(([key,value]) =>{
        if(value) filters[key] = value; // Ajoute le filtre si défini.
    });


    mongomock.findGames(filters,page_number).then(games=>{
        res.json(games);
    }).catch(error =>{
        let statusValue;
        switch(true){
            case (error instanceof TypeError) || (error instanceof ReferenceError):
                statusValue=400;
                break;
            case(error.message === `Aucune données n'a été trouvé pour la requête saisie.`):
                statusValue=404;
                break;
            default:
                statusValue=500;
        }

        res.status(statusValue).json({message:error.message, status:error.status, timestamp:error.timestamp});
    })

});

app.get('/gamelist/:user_id?', verifyToken, checkIfTokenRevoked, (req, res) => {
    let user_id = Number(req.params.user_id);
    const response ={};

    if (!user_id) user_id = req.user.user_id;

    if (req.newAccesToken) {
        response['newAccesToken'] = req.newAccesToken;
    }
    mongomock.userGameList(user_id)
        .then(gameList => {

            if (gameList === null || gameList.length === 0) {
                res.status(404).json({ message: "Aucun jeu trouvé pour cet utilisateur." });
            } else {
                res.status(200).json({...response, gameList});
            }
        })
        .catch(error => {

            let statusValue;

            if( error instanceof TypeError || error instanceof ReferenceError){
                statusValue=400;
            } 
            else if(error.message === `L'utilisateur d'id (${user_id}) n'a pas été trouvé.`){
                statusValue=404;
            } 
            else {
                statusValue=500;
            }
            
            res.status(statusValue).json({message:error.message, status:error.status, timestamp:error.timestamp});
        });

});

app.post('/add_user', async (req,res)=>{

    const {user_email, user_username, user_pass} = req.body;

    if(!user_email || !user_username || !user_pass) return res.status(400).json({message:`Un ou plusieurs paramètres sont manquants.`, status:400, timestamp: new Date().toString()});

    if(!checkIfEmailIsValid(user_email)) {
        return res.status(500).json({
            message: `Email invalid.`,
            status:500,
            timestamp:new Date().toString()
        })
    };

    if(!checkIfUserNameIsValid(user_username)) { 
        return res.status(500).json({
            message: `Username invalid.`,
            status:500,
            timestamp:new Date().toString()
        })
    };

    if(!checkIfPassIsValid(user_pass)) {
        return res.status(500).json({
            message: `Mot de passe trop simple et/ou trop court.`,
            status:500,
            timestamp:new Date().toString()
        });
    };
    
    const hashPass= await hashPassword(user_pass);

    mongomock.addUser({"email":user_email, "pass":hashPass, "username":user_username,"Game_list":[],"profile_picture":""}).then(promise_response=>{
        res.json(promise_response);

    }).catch(error =>{

        let statusValue;

        if (error instanceof TypeError){
            statusValue=500;
        }
        else if (error.message === `L'email saisie n'est pas disponible.` || error.message === `L'username saisie n'est pas disponible.`){
            statusValue=409;
        }
        else if (error.message === `Un ou plusieurs paramètres sont manquants.`){
            statusValue=400;
        }
        else{
            statusValue=500;
        }

        res.status(statusValue).json({message:error.message, status:error.status, timestamp:error.timestamp});
    })

});

app.post('/del_user', async (req, res) => {
    const user_id = Number(req.user.user_id);
    const attempt_pass = req.user_pass;

    if (!user_id) return res.status(400).json({message: 'No user id specified.', status: 400, timestamp: new Date().toString()});
    if (!attempt_pass) return res.status(400).json({message: 'No password specified.', status: 400, timestamp: new Date().toString()});
    if (attempt_pass.length > 128) return res.status(400).json({message: 'The information provided is incorrect.', status: 400, timestamp: new Date().toString()});

    try {
        const user = await mongomock.findUser(user_id);

        if (!user) return res.status(400).json({message: 'No user has been found.', status: 400, timestamp: new Date().toString()});   
        
        const isSamePassword = await bcrypt.compare(attempt_pass, user.user_pass);
        if (!isSamePassword)  return res.status(400).json({message: 'The information provided is incorrect.', status: 400, timestamp: new Date().toString()});

        const response = await mongomock.delUser(user_id);

        res.status(200).json(response);
    } catch (e) {
        res.status(500).json({message: e.message, status: 500, timestamp: new Date().toString()});
    }
})

app.get('/login', (req, res) => {
    // Si l'utilisateur est déjà connecté, redirige-le ailleurs
    if(req.signedCookies.refreshToken) {
        
       return res.status(200).json({redirectUrl: '/'});
      
    }
    /** if(req.user) {
        const accessToken = req.headers.authorization.split(" ")[1];
        if (accessToken) {
            return res.status(200).json({redirectUrl: '/'});
        }
    } */

    if (req.newAccesToken) {
        return res.status(200).json({newAccessToken: req.newAccesToken || null, redirectUrl: '/'})
    }
    
    res.status(200);
    
  });

app.post('/login_process', (req,res)=>{
    
    const user_email = req.body.user_email;
    const user_pass = req.body.user_pass;

    if(!user_pass) return res.status(400).json({message:`Aucun mot de passe n'a été spécifié.`});

    mongomock.findUser(user_email).then(user_info=>{
        const user = user_info;

        if(!user) throw new Error(`Les données saisies n'ont pas permis de vous authentifier.`);

        bcrypt.compare(user_pass,user.pass).then( async (isMatch) => {
            if(isMatch){
                const agent = useragent.parse(req.headers['user-agent']); // Facilite l'extraction des informations de l'agent.

                const accessToken = jwt.sign({
                    "user_id":user.user_id,
                    "user_email":user.user_email,
                    "photoprofil":user.photoprofil,
                    "csrf_token":crypto.lib.WordArray.random(32).toString(crypto.enc.Hex)
                }, process.env.ACCES_JWT_SECRET, options);

                const refreshToken = jwt.sign({},process.env.REFRESH_JWT_SECRET,{
                    expiresIn: '5d', 
                    algorithm: 'HS256'
                });
            
                res.cookie('refreshToken', refreshToken, {
                    httpOnly:true,          // Le cookie ne sera pas accessible depuis le JS.
                    secure:false,            // Le cookie sera envoyé via le protocol HTTPS. (mettre à true en production)
                    sameSite:'Lax',      // On accepte que les cookies venant du même domaine (comprend sous-domaines).  
                    maxAge: 5 * 24 * 60 * 60 * 1000,   // Expiration 5j.
                    signed: true,
                    credentials:true,
                });

                await TokensCollection.create({
                    token: accessToken, type: "access",
                    userId: new mongoose.Types.ObjectId(user.user_id),
                    createdAt: new Date(Date.now()).toUTCString(), expiredAt: new Date(Date.now() + 15 * 60 * 1000).toUTCString(),
                    ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
                    deviceInfo: agent.device 
                });

                await TokensCollection.create({
                    token: refreshToken,
                    type: "refresh",
                    userId: new mongoose.Types.ObjectId(user.user_id),
                    createdAt: new Date(Date.now()).toUTCString(),
                    expiredAt: new Date(Date.now() + 5 * 24 * 60 * 3600 * 1000).toUTCString(),
                    ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
                    deviceInfo: agent.device 
                });

                return res.status(200).json({accessToken});
            } else {
                return res.status(401).json({message: `Les données saisies n'ont pas permis de vous authentifier.`})
            }
        }).catch(error => {
            let statusValue;

            if (error instanceof ReferenceError) {
                statusValue = 400;
            } else {
                statusValue = 500;
            }

            return res.status(statusValue).json({ message: error.message, status: error.status, timestamp: error.timestamp });
        });
    
    }).catch(error =>{
        let statusValue;

        if (error instanceof ReferenceError) {
            statusValue = 400;
        } else {
            statusValue = 500;
        }
        return res.status(statusValue).json({message:error.message, status:error.status, timestamp:error.timestamp});
    })
        
});

app.post('/logout', verifyToken, async (req,res) => {
    const refreshToken = req.signedCookies.refreshToken;
    const accessToken = req.headers.authorization.split(' ')[1];

    if (refreshToken && accessToken) {
        await TokensCollection.updateOne(
            {token: refreshToken},
            {$set: { isRevoked: true, revokedAt: new Date(Date.now()).toUTCString()}}
        )

        await TokensCollection.updateOne(
            {token: accessToken},
            {$set: { isRevoked: true, revokedAt: new Date(Date.now()).toUTCString()}}
        )
    }
    res.clearCookie('refreshToken',{
        httpOnly:true,          
        secure:false,
        sameSite:'Lax', 
        signed: true,
    });

    res.status(200).json({message: `Deconnexion réussie`});
});

app.get('/fetch_game_comments', (req,res)=>{
    const game_id = Number(req.query.game_id);
    const page_number = Number(req.query.page_number || 1);
    
    mongomock.fetchGameComments(game_id,page_number).then(promise_response=>{
        res.json(promise_response);
    }).catch(error =>{
        let statusValue;

        if (error instanceof ReferenceError) {
            statusValue = 400;
        } 
        else if(error.message === `Le jeu d'id (${game_id}) n'a pas été trouvé dans la bd.`) {
            statusValue = 401;
        } else {
            statusValue = 500;
        }

        res.status(statusValue).json({message:error.message, status:error.status, timestamp:error.timestamp});
    })

});

app.post('/add_comment', verifyToken, checkCommentCompliance, (req,res)=>{
    const user_id = req.user.user_id;
    const comment_content = String(req.body.comment_content);
    const game_id=Number(req.body.game_id);
    const parent_id = Number(req.body.parent_id) || 0; // 0 if parent_id is undefined.

    // Shearch the user & game in the bd

    // Shearch the parent comment if necessary

    
    mongomock.addComments({user_id,comment_content,game_id,parent_id}).then(promise_response=>{
        res.json(promise_response);
    }).catch(error =>{
        let statusValue;

        if(error instanceof ReferenceError) {
            statusValue = 400;
        } else {
            statusValue = 500;
        }
        res.status(statusValue).json({message:error.message, status:error.status, timestamp:error.timestamp});
    })
    
});


app.post('/del_comment', verifyToken, async (req,res)=>{
    const user_id = req.user.user_id;
    const comment_id = Number(req.body.comment_id);
    const game_id=Number(req.body.game_id);

    if (!user_id || !comment_id || !game_id) return  res.status(400).json({message: "Some arguments are missing.", status:400, timestamp: new Date().toString()});

    try {
        // Shearch the user & game & comment are in the bd
        const user = await mongomock.findUser(user_id);
        if (!user) return res.status(404).json({message: "Resource not found", status:404, timestamp: new Date().toString()});

        const game = await mongomock.findGames({game_id}, 1);
        if (!game) return res.status(404).json({message: "Resource not found", status:404, timestamp: new Date().toString()});

        let i = 1;
        let commentIsInGame = false;

        while (true) {
            const commentsPage = await mongomock.fetchGameComments(game_id,i);

            if (commentsPage.length === 0) {
                break;
            }

            const comment = commentsPage.some(comment => comment.comment_id === comment_id);

            if (comment) {
                commentIsInGame = true;
                break;
            }
            
            i++
        }
  
        if (!commentIsInGame) return res.status(404).json({message: "Comment not found", status:404, timestamp: new Date().toString()});


        // Del the comment
        const response = await mongomock.delComment(comment_id);
        return res.status(200).json(response);

    } catch(e) {
        return res.status(500).json({message: `An error has occurred: ${e.message}`, status:500, timestamp: new Date().toString()});
    }
    
});

app.post('/add_game_to_list', verifyToken, (req,res)=>{
    const user_id = req.user.user_id;
    const game_id = Number(req.body.game_id);

    if (!user_id) return  res.status(500).json({message: "The property user_id  of the object req.user has not been specified.", status: 500, timestamp: new Date().toString()});
    if (!game_id) return  res.status(400).json({message: "No game_id specified.", status: 400, timestamp: new Date().toString()});

    if(user_id !== req.user.user_id)  return  res.status(400).json({message: "No user_id specified.", status: 400, timestamp: new Date().toString()})
    
    // Check that the user and the game are in the bd

    // Check that the game is not already in the user's list
    
    mongomock.addGameIntoList(user_id,game_id).then((promise_response)=>{
        res.json(promise_response);
    }).catch((error)=>{
        let status = 500;

        if (error.message === "The user has not been found." || error.message === "The game has not been found." ) status = 404;

        res.status(status).json({message: error.message, status, timestamp: new Date().toString()})
    })
   
});

app.post('/like_comment', verifyToken, (req,res)=>{
    const user_id = req.user.user_id;
    const game_id = Number(req.body.game_id);
    const comment_id= Number(req.body.comment_id);

    if (!user_id) return  res.status(500).json({message: "The property user_id  of the object req.user has not been specified.", status: 500, timestamp: new Date().toString()});
    if (!game_id) return  res.status(400).json({message: "No game_id specified.", status: 400, timestamp: new Date().toString()});
    if (!comment_id) return  res.status(400).json({message: "No comment_id specified.", status: 400, timestamp: new Date().toString()});

    
    // Check if the game and user exists in the bd
    // Same for the comment

    // Check if the comment is not already like

    mongomock.addCommentLike(user_id,game_id,comment_id).then((promise_response)=>{
        res.status(200).json({response: promise_response});
    }).catch((error)=>{
        let status = 500;
        
        if (error.type === ReferenceError) {
            status = 400;
        }
        else if (error.message.includes("not found")) {
            status = 404;
        }
        else if (error.message.includes("already like")) {
            status = 400;
        }

        res.status(status).json({message: error.message, status: status, timestamp: new Date().toString()})
    })
   
});

app.post('/unlike_comment', verifyToken, (req,res)=>{
    const user_id = req.user.user_id;
    const game_id = Number(req.body.game_id);
    const comment_id= Number(req.body.comment_id);

    if (!user_id) return  res.status(500).json({message: "The property user_id  of the object req.user has not been specified.", status: 500, timestamp: new Date().toString()});
    if (!game_id) return  res.status(400).json({message: "No game_id specified.", status: 400, timestamp: new Date().toString()});
    if (!comment_id) return  res.status(400).json({message: "No comment_id specified.", status: 400, timestamp: new Date().toString()});

    
    // Check if the game and user exists in the bd
    // Same for the comment

    // Check if the comment is like

    
    // Unliked it
    // res.status(200).json({message: error.message, status: status, timestamp: new Date().toString()})
    
});

app.post('/change_password', async (req,res)=>{
    const user_email = req.body.user_email;
    const new_password = req.body.new_password;

    if (!user_email) return res.status(400).json({ message: "Email is required.", status: 400, timestamp: new Date().toString() })
    if (!new_password) return res.status(400).json({ message: "New password is required.", status: 400, timestamp: new Date().toString() });
  
   
    try {
        // Search the user in the bd
        const user = await mongomock.findUser(user_email);
        if (!user) {
            return res.status(404).json({ message: "No user was found with the specified email address.", status: 404, timestamp: new Date().toString() });
        }

        // Check the compliance of the password
        if (!checkIfPassIsValid(new_password)) {
            return res.status(400).json({ message: "The password must contain at least 8 characters, 1 uppercase letter and one special character.", status: 400, timestamp: new Date().toString() });
        }

        // Check that the new password is different from the old one.
        const isSamePassword = await bcrypt.compare(new_password, user.pass);

        if (isSamePassword) {
            return res.status(400).json({
                message: "The new password must be different from the old one.",
                status: 400,
                timestamp: new Date().toString()
            });
        }

        // Hash the new pass
        const hashedPassword =await bcrypt.hash(new_password,10);

        // Update the user's pass in the database
        await mongomock.changePassword(user.user_id, hashedPassword);
        return res.status(200).json(`The password has been change.`);

    } catch (error) {
        console.error("Internal error :", error);
        return res.status(500).json({ message: error.message, status:500, timestamp: new Date().toString() });
    }
    
   
});

// app.post('/send_password_recovery_mail',(req,res) => {
//     const user_email = req.user_email;

//     if(!user_email) return res.status(400).json({message:`Veuillez spécifier un mail`,status:400, timestamp: new Date().toString()});
//     if(!checkIfEmailIsValid(user_email)) return res.status(400).json({message:`Mail invalide`,status:400, timestamp: new Date().toString()});

//     mockData.findUser(user_email).then(user => {    
//         const cookieData = {    // Données qui seront stocké dans le cookie.
//             recovery_token: crypto.lib.WordArray.random(32).toString(crypto.enc.Hex),
//             user_id:user.user_id,
//             user_email:user.user_email,
//         }

//         res.cookie('recovery_cookie', JSON.stringify(cookieData), { // Ajoute le cookie dans l'entête de la réponse.
//             httpOnly: true,
//             secure: true,
//             maxAge: 60 * 60 * 1000, // 1h de durée de vie.
//             signed: true, // Signe le cookie pour garantir son intégrité.
//         });

//         const resetLink = (`https:5001/reset-password?token=${cookieData.recovery_token}`);
//         const text = `Cliquez sur le lien suivant pour réinitialiser votre mot de passe : ${resetLink}`;
//         sendRecoveryMail(user.user_email,text);

//         res.status(200).json(`L'email de récupération a bien été envoyé.`);
//     }).catch(error => {
//         res.status(500).json({message:`Une erreur est survenu lors de l'envoie du mail.`,status:500, timestamp: new Date().toString()});
//     })
   
// });

app.get('/most_added_games', (req,res)=>{
    
    mongomock.tenMostAddedGames().then((promise_response)=>{
        res.json(promise_response);
    }).catch((error)=>{
        res.status(500).json({message: "Soucis rencontré lors de l'ajout du jeu :",error})
    })
   
});

app.get('/top_rated_games_by_genre', (req,res)=>{
    const genre=req.query.genre;

    mongomock.topRatedGameByGenre(genre).then((promise_response)=>{
        res.json(promise_response);
    }).catch((error)=>{
        res.status(500).json({message: "Soucis rencontré lors de la récupération des top_rated_games_by_genre :",error})
    })
   
});

app.get('/most_recent_games', (req,res)=>{
    const page_number=req.query.page_number;
    const game_type=req.query.game_type || "any";

    mongomock.mostRecentGame(game_type,page_number).then((promise_response)=>{
        res.json(promise_response);
    }).catch((error)=>{
        res.status(500).json({message: "Soucis rencontré lors de la récupération des top_rated_games_by_genre :",error})
    })
   
});

const PORT = 5001; // Changez 5000 en un autre port, comme 5001

app.listen(PORT, () => {
  console.log(`Serveur en cours d'exécution sur http://localhost:${PORT}`);
});


export default app;
