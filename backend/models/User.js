const mongoose = require("mongoose");

const tokenSchema = new mongoose.Schema({
    token: { type: String, required: true },
    type: { type: String, enum: ['access', 'refresh'], required: true },
    user_id: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now },
    expiredAt: { type: Date, require: true },
    isRevoked: { type: Boolean, default: false },
    revokedAt: { type: Date, default: null },
    ipAddress: { type: String, require: true },
    deviceInfo: { type: String, require: true},
  });


const userSchema = new mongoose.Schema({
    user_id: { type: Number, unique: true, required: true, index: true },
    username: { type: String, required: true },
    pass: { type: String, required: true },
    email: { type: String, required: true },
    tokens:{ type: [tokenSchema], default: [] },
    game_list: { type: [Number], default: [] },
    profile_picture: { type: String, default: 'https://i.pinimg.com/736x/38/d7/1e/38d71ee59724a95fe5877dd06d78d844.jpg' },
    bio: {type: String, default: "Personnalisez votre bio"},
    createdAt: { type: Date, default: Date.now }
  });

  module.exports = mongoose.model('User', userSchema);