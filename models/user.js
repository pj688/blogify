const { createHmac, randomBytes } = require('crypto');

const { Schema, model } = require('mongoose');

const { createTokenForUser } = require('../services/authentication');

const userSchema = new Schema({
    fullName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    salt: {    //random salt used for password hashing
        type: String,
    },
    password: {   //store hashed password
        type: String,
        required: true,
    },
    profileImageURL: {
        type: String,
        default: '/images/images.png',
    },
    role: {
        type: String,
        enum: ['USER', 'ADMIN'],
        default: 'USER',
    },
}, { timestamps: true });

// Run this function before saving a user(for hashed password)
userSchema.pre('save', function () {
    const user = this;

    if (!user.isModified('password')) return;

    const salt = randomBytes(16).toString();
    const hashedPassword = createHmac('sha256', salt).update(user.password).digest('hex');

    this.salt = salt;
    this.password = hashedPassword;

    // next();
});

// fn to verify login credentials and generate a token
userSchema.static('matchPasswordAndGenerateToken',async function (email, password) {
    const user = await this.findOne({email});
    if(!user) throw new Error('User not found!');

    const salt = user.salt;
    const hashedPassword = user.password;

    // Hash entered password using the stored salt
    const userProvidedHash = createHmac("sha256",salt)
        .update(password)
        .digest("hex");

        if(hashedPassword !== userProvidedHash) throw new Error('Incorrect Password');

        const token = createTokenForUser(user); //generate jwt token for user
        return token;
});
const User = model('user', userSchema);

module.exports = User;