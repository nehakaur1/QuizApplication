const mongoose = require('mongoose');

// Create a schema
const userSchema = new mongoose.Schema({
    email: { type: String, required: true },
    password: { type: String,required:true },
    highscore: { type: Number, default: 0 }
});

// Create a model
const UserModel = mongoose.model('User', userSchema);

// Export the model
module.exports = UserModel;
