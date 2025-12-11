const express = require('express'); // Import the Express module
const app = express(); // Create an Express application
const User = require('./schema'); // Import the User model
const cors = require('cors'); // Import CORS middleware
const dbConnect = require('./config'); // Import the database connection
const bcrypt = require('bcrypt'); // Import bcrypt for password hashing
// Connect to the database
dbConnect();

// Middleware
app.use(express.json()); // Parse incoming JSON requests
app.use(cors()); // Enable CORS for cross-origin requests

// Port number
const PORT = 3000;

// Root route
app.get('/', (req, res) => {
  res.send('Hello, World!');
});

// Register route
app.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for missing fields
    if (!email || !password) {
      return res.status(400).json({ error: 'Name and password are required.' });
    }

    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 10);
    //find the user in the database
    const user = await User.findOne({ email });
    if (user) {
      return res.status(409).json({ error: 'User already exists.' });
    }
    // Create and save the new user
    const newUser = new User({ email, password: hashedPassword });
    await newUser.save();

    // Send success response
    res.status(201).json({ message: 'User registered successfully.', user: { email: newUser.email } });
    console.log('User registered successfully.');
  } catch (error) {
    // Handle errors
    console.error('Error registering user:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// Login route
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for missing fields
    if (!email || !password) {
      return res.status(400).json({ error: 'Name and password are required.' });
    }

    // Find the user in the database
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Compare the provided password with the stored hashed password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid password.' });
    }

    // Send success response with specific user details (name and highScore)
    const userResponse = {
      email: user.email,
      highScore: user.highScore || 0,  // Default to 0 if no high score is set
    };

    res.status(200).json({
      message: 'Login successful.',
      user: userResponse,
    });
    console.log('User logged in successfully.');
  } catch (error) {
    // Handle errors
    console.error('Error logging in user:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});
app.put('/update-highscore', async (req, res) => {
  try {
    const { userId, highScore } = req.body;

    // Validate the incoming data
    if (!userId || !highScore) {
      return res.status(400).json({ error: 'User ID and high score are required.' });
    }

    // Find the user in the database
    const user = await User.findOne({ email: userId });
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    console.log('Current High Score:', user.highScore);
    console.log('New High Score:', highScore);

    // If the new high score is greater than the stored one, update it
    if (highScore > user.highScore) {
      // Update the high score and return the updated user data
      const updatedUser = await User.findOneAndUpdate(
        { email: userId },
        { highScore: highScore },
        { new: true } // Return the updated user document
      );

      return res.status(200).json({
        message: 'High score updated successfully.',
        highScore: updatedUser.highScore, // Return the updated high score
      });
    }

    // If the current high score is not greater, send a response without updating
    return res.status(200).json({
      message: 'High score not updated, it is not higher than the current one.',
      highScore: user.highScore, // Return the existing high score
    });
  } catch (error) {
    console.error('Error updating high score:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});


// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
