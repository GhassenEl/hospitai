import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { signToken, authRequired } from '../middleware/auth.js';

export function authRouter(memory) {
  const router = Router();

  router.post('/login', async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'email/password requis' });

    let user;
    if (memory) {
      user = memory.findUserByEmail(email);
      if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return res.status(401).json({ error: 'Identifiants invalides' });
      }
      const token = signToken(user);
      return res.json({
        token,
        user: { id: user._id, email: user.email, name: user.name, role: user.role },
      });
    }

    user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }
    const token = signToken(user);
    res.json({
      token,
      user: { id: user._id, email: user.email, name: user.name, role: user.role },
    });
  });

  router.get('/me', authRequired, async (req, res) => {
    res.json({ user: req.user });
  });

  return router;
}
