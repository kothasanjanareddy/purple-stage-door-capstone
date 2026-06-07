import jwt from 'jsonwebtoken';

const UserAuthMiddleware = (roles = []) => {
  return (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Access Denied. No token provided.' });
      }

      const token = authHeader.split(' ')[1];

      // Verify the JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Check if user role is allowed (if roles array is not empty)
      if (roles.length && !roles.includes(decoded.role)) {
        return res.status(403).json({ message: 'Forbidden. Insufficient permissions.' });
      }

      // Attach user info to request object for later middleware/controllers
      req.user = decoded;

      console.log(`UserAuthMiddleware: Authenticated user with role ${decoded.role}`);

      next(); // pass control
    } catch (error) {
      console.error('UserAuthMiddleware Error:', error);
      return res.status(401).json({ message: 'Invalid or expired token.' });
    }
  };
};

export default UserAuthMiddleware;
