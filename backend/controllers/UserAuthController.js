import UserAuth from '../beans/UserAuthModel.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// Helper function to generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' } // Token valid for 1 hour, adjust as needed
  );
};

// Route for user sign-in
const signIn = async (request, response) => {
  try {
    console.log(" Sign-in request received");
    console.log(" Request Body:", request.body);

    const { email, password } = request.body;

    if (!email || !password) {
      return response.status(400).json({ message: 'Email and password are required' });
    }

    const user = await UserAuth.findOne({ email });
    console.log(" User found in DB:", user);

    if (!user) {
      return response.status(404).json({ message: 'User not found' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log(" Password valid:", isPasswordValid);

    if (!isPasswordValid) {
      return response.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user);

    return response.status(200).json({
      message: 'Sign-in successful',
      user: { id: user._id, email: user.email, role: user.role },
      token // Send JWT token here
    });
  } catch (error) {
    console.error(" Error during sign-in:", error);

    return response.status(500).json({
      message: 'Internal server error',
      error: error.message,
      stack: error.stack
    });
  }
};

// Route for Sign-up
const signUp = async (request, response) => {
  try {
    const { email, password, role } = request.body;

    // Check if the user already exists
    const existingUser = await UserAuth.findOne({ email });
    if (existingUser) {
      return response.status(400).json({ message: 'User already exists' });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create the user
    const newUser = new UserAuth({
      email,
      password: hashedPassword,
      role,
    });

    await newUser.save();

    const token = generateToken(newUser);

    return response.status(201).json({
      message: 'User created successfully',
      user: { id: newUser._id, email: newUser.email, role: newUser.role },
      token // Optionally sign in user immediately by sending token
    });
  } catch (err) {
    console.error('Error during sign-up:', err.message);
    response.status(500).json({ message: 'Internal server error' });
  }
};

// Forgot password - verify email + DOB
const forgotPassword = async (req, res) => {
  try {
    const { email, dob, newPassword } = req.body;

    if (!email || !dob || !newPassword) {
      return res.status(400).json({ message: 'Email, DOB, and new password are required' });
    }

    const user = await UserAuth.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Match DOB (cast both to string YYYY-MM-DD for safety)
    const userDob = new Date(user.dob).toISOString().split("T")[0];
    const providedDob = new Date(dob).toISOString().split("T")[0];

    if (userDob !== providedDob) {
      return res.status(400).json({ message: 'DOB does not match our records' });
    }

    // Hash and update password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    return res.status(200).json({ message: 'Password reset successful. You can now log in.' });
  } catch (err) {
    console.error("Forgot Password Error:", err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export default { signIn, signUp, forgotPassword };
