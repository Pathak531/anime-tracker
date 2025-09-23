const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';

const adminAuth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');

    if (!authHeader) {
      return res.status(401).json({ error: 'No token provided', message: 'No token provided' });
    }

    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Invalid token format', message: 'Invalid token format' });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await User.findById(decoded.id);

      if (!user) {
        return res.status(401).json({ error: 'User not found', message: 'User not found' });
      }

      if (!user.isAdmin) {
        return res.status(403).json({
          error: 'Admin access required',
          message: 'You must be an administrator to access this resource'
        });
      }

      req.user = { _id: user._id, id: user._id.toString(), username: user.username };
      req.admin = {
        id: user._id,
        username: user.username,
        isAdmin: user.isAdmin
      };

      next();
    } catch (jwtError) {
      return res.status(401).json({ error: 'Token is not valid', message: 'Token is not valid' });
    }
  } catch (error) {
    console.error('Admin auth middleware error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Internal server error'
    });
  }
};

module.exports = adminAuth;
