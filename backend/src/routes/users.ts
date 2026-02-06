import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { Request } from 'express';
import { User } from '../controllers/authController';

interface AuthenticatedRequest extends Request {
  user?: User;
}

const router = express.Router();

// Protected route to get user profile
router.get('/profile', authenticateToken, (req: AuthenticatedRequest, res) => {
  res.json({
    message: 'User profile retrieved successfully',
    user: req.user
  });
});

export default router;