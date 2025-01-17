import mongomock from "./mongomock";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import useragent from 'useragent';



export const checkIfEmailIsValid = (email) => {
    const emailRegex = /^(?=.{1,55}$)[a-zA-Z0-9](?!.*\.\.)[a-zA-Z0-9._%+-]{0,62}@[a-zA-Z0-9.-]{1,63}\.[a-zA-Z]{2,6}$/;

    return emailRegex.test(email);
}

export const checkIfUserNameIsValid = (username) => {
    const usernameRegex = /^(?=.{7,25}$)(?!.*--)(?!.*([a-zA-Z])\1\1)[a-zA-Z0-9](?!.*-$)[a-zA-Z0-9-]*[a-zA-Z0-9]$/;

    return usernameRegex.test(username);
}

export const checkIfPassIsValid = (password) => {
    if (password.trim() === "") return false;

    const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&\s])((?!\s\s).){8,128}$/;

    return passRegex.test(password);

}

export const hashPassword = async (password) => {
    try{
        const saltRounds=10; // Nb de tours pour gen le sel (plus il est élévé, plus c'est sécurisé).
        const hashPassword = await bcrypt.hash(password, saltRounds);
        return hashPassword

    } catch(e){
        return e;
    }
    
}

export async function addGameToList(user_id, game_id) {
    if (!user_id) {
        throw new Error("The property user_id of the object req.user has not been specified.");
    }
    if (!game_id) {
        throw new Error("No game_id specified.");
    }

    try {
        // Check if the user and the game exist in the database
        // If the user or the game doesn't exist, throw an exception
        const gameExists = await mongomock.findGames({game_id},1);
        const userExists = await mongomock.findUser(user_id);
        
        if (!gameExists) {
            throw new Error("The game has not been found.");
        }
        if (!userExists) {
            throw new Error("The user has not been found.");
        }

        // Check if the game is already in the user's list
        const userGameList = await mongomock.userGameList(user_id);
        const isAlreadyInList = userGameList.some(game => game.game_id === game_id);

        if (isAlreadyInList) {
            throw new Error("The game is already in the user's list.");
        }

        // Add the game to the user's list
        return await mongomock.addGameIntoList(user_id, game_id);
    } catch(e) {
        throw e;
    }
}


export async function searchGame(filters,page_number) {

    const checkedFilters = {}; // Filter who will be used.

   try {
        Object.entries(filters).forEach(([key,value]) =>{
            if(value) checkedFilters[key] = value; // Add the filter if he's defined
        });


        if (Object.keys(filters).length === 0) throw new ReferenceError("No filters have been specified.");

        return await mongomock.findGames(checkedFilters,page_number || 1);
   } catch(e) {
        throw e;
   }

}


export async function getUserGameList(user_id) {
    // If no user_id is provided, throw an error
    if (!user_id) {
        throw new Error("The user_id has not been specified.");
    }

    try {
         // Get the user from the database
        const user = await mongomock.findUser(user_id);
        
        // If the user does not exist, throw an error
        if (!user) {
            throw new Error("Your request could not be processed, please check again.");
        }

        // Get the user's game list from the database
        const gameList = await mongomock.userGameList(user_id);

        // Return the game list along with any other additional information
        return gameList;
    } catch(e) {
        throw e;
    }
}

export async function addUser(user_email, hashPass, user_username) {
    if (!user_email || !hashPass || !user_username) throw new Error("missing arguments.");


    try {
        // Check if email and  username is already taken.


        const response = await mongomock.addUser({"email":user_email, "pass":hashPass, "username":user_username,"Game_list":[],"profile_picture":""});
        return response
    } catch (e) {
        throw e;
    }
}

export async function delUser(user_id, attempt_pass) {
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
        const user = await mongomock.findUser(user_id);
        if (!user) {
            throw new Error("No user has been found.");
        }

        // Compare the provided password with the stored password
        const isSamePassword = await bcrypt.compare(attempt_pass, user.user_pass);
        if (!isSamePassword) {
            throw new Error("The information provided is incorrect.");
        }

        // Delete the user from the database
        return await mongomock.delUser(user_id);
   } catch(e) {
        throw e;
   }
}


 // Check if a new access token is provided, to include it in the response
//  const response = {};
//  if (newAccessToken) {
//      response['newAccessToken'] = newAccessToken;
//  }

export async function processLogin(user_email, user_pass, req) {
    if (!user_pass) {
        throw new Error("No password has been specified.");
    }

    try {
        const user = await mongomock.findUser(user_email);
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
                user_email: user.user_email,
                photoprofil: user.photoprofil,
                csrf_token: crypto.randomBytes(32).toString('hex'),
            },
            process.env.ACCES_JWT_SECRET,
            { expiresIn: '15m', algorithm: 'HS256' }
        );

        const refreshToken = jwt.sign({}, process.env.REFRESH_JWT_SECRET, {
            expiresIn: '5d',
            algorithm: 'HS256',
        });

        // await TokensCollection.create({
    //     token: accessToken,
    //     type: 'access',
    //     userId: new mongoose.Types.ObjectId(user.user_id),
    //     createdAt: new Date().toISOString(),
    //     expiredAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    //     ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
    //     deviceInfo: agent.device,
    // });

    // await TokensCollection.create({
    //     token: refreshToken,
    //     type: 'refresh',
    //     userId: new mongoose.Types.ObjectId(user.user_id),
    //     createdAt: new Date().toISOString(),
    //     expiredAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    //     ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
    //     deviceInfo: agent.device,
    // });


        return { accessToken, refreshToken };
    } catch(e) {
        throw e;
    }
  
}

export async function logoutProcess(refreshToken, accessToken, req) {
    if (refreshToken && accessToken) {
        const user = req.user;
        const agent = useragent.parse(req.headers['user-agent']);

        await mongomock.addToken('access', {
            token: accessToken,
            userId: user.user_id,
            createdAt: new Date(),
            expiredAt: new Date(Date.now() + 15 * 60 * 1000), // Expires in 15 minutes
            ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
            deviceInfo: agent.device,
            isRevoked: false,
            revokedAt: null,
          });
        
         
          await mongomock.addToken('refresh', {
            token: refreshToken,
            userId:  user.user_id,
            createdAt: new Date(),
            expiredAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // Expires in 5 days
            ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
            deviceInfo: agent.device,
            isRevoked: false,
            revokedAt: null,
          });
    }

    return { message: 'Successful disconnection', removeAccessToken: true };
}

export async function fetchGameComments(game_id, page_number) {
    // Vérification que les paramètres sont définis
    if (!game_id) {
        throw new Error("Game Id not specified.");
    }

    if (!page_number) {
        throw new Error("Page number not specified.");
    }

    try {
        // Vérification que le jeu existe
        const gameExists = await mongomock.findGames({game_id}, 1);
        if (!gameExists) {
            throw new Error(`Game not found.`);
        }

        const comments = await mongomock.fetchGameComments(game_id, page_number);

        return comments;
    } catch (e) {
        throw e;
    }
}

export async function addComment(user_id, comment_content, game_id, parent_id) {
    try {
        // Verifying the user's existence
        const user = await mongomock.findUser(user_id);
        if (!user) {
            throw new Error('User not found.');
        }

        // Verifying the game's existence
        const game = await mongomock.findGames({game_id}, 1);
        if (!game) {
            throw new Error('Game not found.');
        }

        // Create a new comment
        const newComment = {
            user_id,
            comment_content,
            game_id,
            parent_id,
        };

        // Save it in the bd
        const response = await mongomock.addComments(newComment);

        // Return the response
        return response;
    } catch(e) {
        throw e;
    }
}

export async function addCommentLike(user_id, game_id, comment_id) {

    if (!user_id || !game_id || !comment_id) {
        throw new ReferenceError("arguments missing.");
    }

    try {
        // Check if the user exists in the database
        const user = await mongomock.findUser(user_id);
        if (!user) {
            throw new ReferenceError("User not found.");
        }

        // Check if the game exists in the database
        const game = await mongomock.findGames({game_id}, 1);
        if (!game) {
            throw new Error("Game not found.");
        }

        // Check if the comment exists and belongs to the specified game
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

        if (!commentIsInGame) {
            throw new Error("Comment not found or does not belong to the specified game.");
        }

        // Check if the comment has already been liked by this user
        
    

        const response = await mongomock.addCommentLike(user_id, game_id, comment_id);

        // Return the result 
        return response ;
    } catch(e) {
        throw e;
    }
}

export async function delComment(user_id, game_id, comment_id) {
    // Check if the user exists in the database
    const user = await mongomock.findUser(user_id);
    if (!user) {
        throw new Error("Resource not found.");
    }

    // Check if the game exists in the database
    const game = await mongomock.findGames({game_id}, 1);
    if (!game) {
        throw new Error("Game not found.");
    }

    // Fetch all comments of the game and verify the comment exists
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

    // If the comment does not exist, throw an error
    if (!commentIsInGame) {
        throw new Error("Comment not found.");
    }

    // Delete the comment from the database
    const response = await mongomock.delComment(comment_id);
   
    // Return a success response
    return response;
}

export async function unlikeComment(user_id, game_id, comment_id) {
    if (!user_id || !game_id || !comment_id) throw new ReferenceError("Arguments missing.")

    // Verify if the user exists in the database
    const user = await mongomock.findUser(user_id);
    if (!user) {
        throw new Error("User not found.");
    }

    // Verify if the game exists in the database
    const game = await mongomock.findGames({game_id}, 1);
    if (!game) {
        throw new Error("Game not found.");
    }

    // Verify if the comment exists and belongs to the specified game
   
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

    // If the comment does not exist, throw an error
    if (!commentIsInGame) {
        throw new Error("Comment not found.");
    }

    // Verify if the user has liked this comment
   


    const response = mongomock.deleteCommentLike(user_id, game_id, comment_id); 

    // Return a success response
    return response;
}

export async function changePassword  (user_email, new_password) {
    try {
        // Search the user in the database
        const user = await mongomock.findUser(user_email);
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
        const hashedPassword = await bcrypt.hash(new_password, 10);

        // Update the user's password in the database
        await mongomock.changePassword(user.user_id, hashedPassword);
        
        return { status: 200, message: "The password has been changed successfully." };
    } catch (e) {
        throw e;
    }
};
