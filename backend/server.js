// server.js
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // Tool to scramble passwords
const jwt = require('jsonwebtoken'); // Tool to make wristbands (JWTs)
const cors = require('cors'); // Tool to let our frontend talk to our backend
require('dotenv').config();
const app = express();
app.use(express.json()); // This lets the Guard understand JSON packages
app.use(cors()); // This lets the React frontend (on port 3000) talk to this server (on port 5000)

// Your super-secret key for making wristbands. Keep this safe! In real life, you'd hide this in a .env file.

// Step 2: Connect to the Member List (MongoDB Cloud)
// This is the web address (URL) of your club's member list in the cloud.
// You get this from MongoDB Atlas website when you create a database.
const JWT_SECRET = process.env.JWT_SECRET;
const MONGO_URI = process.env.MONGO_URI; 
mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB Cloud connection successful!"))
  .catch(err => console.error("Could not connect to MongoDB:", err));

// Step 3: Create a Blueprint for a Club Member (Mongoose Schema)
// This is a form that every new member must fill out. It tells the Guard what info to expect.
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true }, // 'unique: true' means no two members can have the same email
  password: { type: String, required: true }
});

// Before saving a new member, we scramble their password so even the Guard can't read it!
userSchema.pre('save', async function(next) {
  // Only scramble the password if it was changed (or is new)
  if (!this.isModified('password')) return next();
  // 'saltRounds' is how complicated the scramble is. 12 is a good number.
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Create the actual Member List model using the blueprint
const User = mongoose.model('User', userSchema);

// Step 4: The Guard's First Job - The Signup Route
// This is the '/api/signup' address that our React form sends data to.
app.post('/api/signup', async (req, res) => {
  console.log("A new member is trying to sign up!", req.body); // The Guard looks at the package (req.body)

  try {
    // 1. The Guard tries to create a new member profile from the form data
    const newUser = await User.create({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password // This will be automatically scrambled by the 'pre-save' hook above!
    });

    // 2. If successful, send a happy message back to the frontend
    res.status(201).json({ 
      message: 'User created successfully!', 
      user: { id: newUser._id, name: newUser.name, email: newUser.email } 
    });

  } catch (error) {
    console.error(error);
    // 3. If something goes wrong (like email already exists), send an error message
    if (error.code === 11000) { // This is MongoDB's error code for a duplicate key (like email)
      res.status(400).json({ message: 'Email already in use. Please use another one.' });
    } else {
      res.status(500).json({ message: 'Error creating user.' });
    }
  }
});

// Step 5: The Guard's Second Job - The Login Route & Making Wristbands (JWT)
// This is the '/api/login' address.
app.post('/api/login', async (req, res) => {
  console.log("A member is trying to log in!", req.body);

  try {
    // 1. The Guard looks for the member in the list by their email
    const user = await User.findOne({ email: req.body.email });
    
    // 2. If the member doesn't exist, send them away
    if (!user) {
      return res.status(400).json({ message: 'User not found. Please sign up first.' });
    }

    // 3. If the member exists, the Guard checks their secret password
    // bcrypt.compare takes the password from the login form, scrambles it the same way, and compares it to the scrambled one in the database.
    const isPasswordCorrect = await bcrypt.compare(req.body.password, user.password);

    // 4. If the password is wrong, send them away
    if (!isPasswordCorrect) {
      return res.status(400).json({ message: 'Invalid password.' });
    }

    // 5. If the password is CORRECT, it's time to make the wristband (JWT)!
    // The wristband contains a hidden message (payload) like the user's ID.
    const token = jwt.sign(
      { userId: user._id }, // The hidden message in the wristband
      JWT_SECRET,          // The secret key to sign the wristband
      { expiresIn: '1h' }  // The wristband expires in 1 hour
    );

    console.log("Login successful! Wristband issued.");

    // 6. The Guard sends the wristband back to the frontend
    res.status(200).json({
      message: 'Login successful!',
      token: token, // This is the JWT wristband!
      user: { id: user._id, name: user.name, email: user.email }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error logging in.' });
  }
});

// Step 6: The Guard's Third Job (BONUS) - A Protected Route & The Middleware
// This is a special members-only room. To get in, you must show your wristband.

// First, let's make a "Wristband Checker" machine (middleware function).
// Its only job is to check if a wristband (JWT) is valid.
const authMiddleware = async (req, res, next) => {
  try {
    // 1. Get the wristband from the request header
    const token = req.header('Authorization')?.replace('Bearer ', ''); // Format: "Bearer <token>"

    // 2. If there's no wristband, don't let them in.
    if (!token) {
      return res.status(401).json({ message: 'Access denied. No wristband provided.' });
    }

    // 3. Verify the wristband using our secret key.
    // jwt.verify will throw an error if the wristband is fake or expired.
    const decoded = jwt.verify(token, JWT_SECRET);

    // 4. If it's valid, find the member from the ID hidden inside the wristband
    const user = await User.findById(decoded.userId).select('-password'); // The '.select('-password')' means "don't send the password back"

    // 5. If the member doesn't exist (anymore), it's a weird error.
    if (!user) {
      return res.status(401).json({ message: 'Invalid wristband. Member not found.' });
    }

    // 6. Attach the member's info to the request object so the next function can use it.
    req.user = user;
    next(); // This says "Everything is cool, let them proceed to the next room/function".

  } catch (error) {
    console.error(error);
    res.status(401).json({ message: 'Invalid or expired wristband.' });
  }
};

// Now, let's create the members-only room. It uses the Wristband Checker (authMiddleware).
app.get('/api/protected', authMiddleware, (req, res) => {
  // If you got here, your wristband was good! The middleware already found your user info (req.user).
  res.json({
    message: `Welcome to the secret room, ${req.user.name}! Your wristband worked perfectly.`,
    yourInfo: req.user
  });
});

// The Guard starts listening for visitors at the clubhouse door (port 5000)
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Clubhouse Guard is on duty at http://localhost:${PORT}`);
});