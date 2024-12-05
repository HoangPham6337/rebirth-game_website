import express from 'express';
import cors from 'cors';
// import mongoose, { mongo } from 'mongoose';
import { mongomock } from './mongomock.js'; // Database mocké.
import session from 'express-session';
import crypto from 'crypto-js';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';


dotenv.config({ path: 'session_secret.env' }); // Charger le fichier d'environnement, contenant la clé secrete.

const checkIfEmailIsValid = (email) => {
    const emailRegex = /^(?=.{1,55}$)[a-zA-Z0-9](?!.*\.\.)[a-zA-Z0-9._%+-]{0,62}@[a-zA-Z0-9.-]{1,63}\.[a-zA-Z]{2,6}$/;

    return emailRegex.test(email);
}

const checkIfUserNameIsValid = (username) => {
    const usernameRegex = /^(?=.{7,25}$)(?!.*--)(?!.*([a-zA-Z])\1\1)[a-zA-Z0-9](?!.*-$)[a-zA-Z0-9-]*[a-zA-Z0-9]$/;

    return usernameRegex.test(username);
}

const checkIfPassIsValid = (password) => {
    const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/;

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

const app = express();

app.use(session({
    secret: process.env.SESSION_SECRET || 'test-secret',
    resave: false,
    saveUninitialized: false,
    cookie:{
        secure: false,
        httpOnly: false,  // Accès JS tant qu'on est en développement.
        maxAge: 900000, // 15 minutes.
        sameSite: "strict" // Limite l'envoie du cookie de session au requête du site.
    }
}));

// Configuration Express
app.use(express.json()); // pour analyser le JSON des requêtes.
app.use(cors()); // Autoriser les requêtes depuis le domaine React
app.use(express.urlencoded({ extended: true }));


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
        console.log(games);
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

app.get('/mygamelist', (req, res) => {
    const user_id = Number(req.query.user_id);

    mongomock.userGameList(user_id)
        .then(gameList => {

            if (gameList === null || gameList.length === 0) {
                res.status(404).json({ message: "Aucun jeu trouvé pour cet utilisateur." });
            } else {
                res.json(gameList);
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

    if(!user_email || !user_username || !user_pass) return res.status(400).json({message:`Un ou plusieurs paramètres sont manquants.`, status:400, timestamp: new Date().toDateString});

    if(!checkIfEmailIsValid(user_email)) {
        return res.status(500).json({
            message: `Email invalid.`,
            status:500,
            timestamp:new Date().toISOString()
        })
    };

    if(!checkIfUserNameIsValid(user_username)) { 
        return res.status(500).json({
            message: `Username invalid.`,
            status:500,
            timestamp:new Date().toISOString()
        })
    };

    if(!checkIfPassIsValid(user_pass)) {
        return res.status(500).json({
            message: `Mot de passe trop simple et/ou trop court.`,
            status:500,
            timestamp:new Date().toISOString()
        });
    };
    
    const hashPass= await hashPassword(user_pass);

    mongomock.addUser({"email":user_email, "pass":hashPass, "username":user_username,"Game_list":[],"profile_picture":""}).then(promise_response=>{
        res.json(promise_response);

    }).catch(error =>{

        let statusValue;

        if(error instanceof TypeError){
            statusValue=500;
        }
        else if(error.message === `L'email saisie n'est pas disponible.` || error.message === `L'username saisie n'est pas disponible.`){
            statusValue=409;
        }
        else if(error.message === `Un ou plusieurs paramètres sont manquants.`){
            statusValue=400;
        }
        else{
            statusValue=500;
        }

        res.status(statusValue).json({message:error.message, status:error.status, timestamp:error.timestamp});
    })

});

app.post('/login_process', (req,res)=>{
    const user_email = req.body.user_email;
    const user_pass = req.body.user_pass;

    if(!user_pass) return res.status(400).json({message:`Aucun mot de passe n'a été spécifié.`});

    mongomock.findUser(user_email).then(user_info=>{
        const user = user_info;

        if(!user) throw new Error(`Les données saisies n'ont pas permis de vous authentifier.`);

        bcrypt.compare(user_pass,user.pass).then(isMatch => {

            if(isMatch){
                req.session.user_id = user.user_id;
                req.session.username = user.username;
                req.session.profile_picture = user.profile_picture;
                req.session.csrf_token = crypto.lib.WordArray.random(32).toString;

                res.json(`Ouverture de session pour l'utilisateur ${user.user_id}.`);
            } else {
                res.status(401).json({message: `Les données saisies n'ont pas permis de vous authentifier.`})
            }
        })
    
    }).catch(error =>{
        let statusValue;

        if (error instanceof ReferenceError) {
            statusValue = 400;
        } else {
            statusValue = 500;
        }
        res.status(statusValue).json({message:error.message, status:error.status, timestamp:error.timestamp});
    })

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

app.post('/add_comment', (req,res)=>{
    const user_id = Number(req.body.user_id);
    const comment_content = String(req.body.comment_content);
    const game_id=Number(req.body.game_id);
    const parent_id = Number(req.body.parent_id) || 0; //Si parent_id est undefined, on assigne 0.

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

app.post('/reply_to_comment', (req,res)=>{
    const game_id = Number(req.body.game_id);
    const comment_id=Number(req.body.target_comment_id);
    const user_id = Number(req.body.user_id);
    const target_user_id = Number(req.body.target_user_id);
    const user_comment = req.body.response_content;
    

   mongomock.replyToComment(game_id, comment_id, user_id, target_user_id, user_comment).then((promise_response) => {
    res.json(promise_response);
   }).catch((error) => {
    res.status(500).json({message: "Soucis rencontré lors du reply", error});
   })
});

app.post('/add_game_to_list', (req,res)=>{
    const user_id = Number(req.body.user_id);
    const game_id = Number(req.body.game_id);
    
    mongomock.addGameIntoList(user_id,game_id).then((promise_response)=>{
        res.json(promise_response);
    }).catch((error)=>{
        res.status(500).json({message: "Soucis rencontré lors de l'ajout du jeu :",error})
    })
   
});

app.post('/like_comment', (req,res)=>{
    const user_id = Number(req.body.user_id);
    const game_id = Number(req.body.game_id);
    const comment_id= Number(req.body.comment_id);
    
    mongomock.addCommentLike(user_id,game_id,comment_id).then((promise_response)=>{
        res.json(promise_response);
    }).catch((error)=>{
        res.status(500).json({message: "Soucis rencontré lors de l'ajout du jeu :",error})
    })
   
});

app.post('/change_password', (req,res)=>{
    const user_id = Number(req.body.user_id);
    const new_password= req.body.new_password;
    
    mongomock.changePassword(user_id,new_password).then((promise_response)=>{
        res.json(promise_response);
    }).catch((error)=>{
        res.status(500).json({message: "Soucis rencontré lors de l'ajout du jeu :",error})
    })
   
});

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