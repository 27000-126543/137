import { Router, type Request, type Response } from 'express';
import type { User } from '../../shared/types.js';
import { UserRepository } from '../data/repositories.js';

const router = Router();

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400).json({
        success: false,
        error: '用户名和密码不能为空',
      });
      return;
    }

    const userWithPassword = await UserRepository.getByUsernameWithPassword(username);

    if (!userWithPassword) {
      res.status(401).json({
        success: false,
        error: '用户名或密码错误',
      });
      return;
    }

    const isPasswordValid = await verifyPassword(password, userWithPassword.passwordHash);

    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        error: '用户名或密码错误',
      });
      return;
    }

    const user: User = userWithPassword.user;

    res.json({
      success: true,
      data: {
        user,
        token: generateToken(user),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '登录失败',
    });
  }
});

async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return password === passwordHash || passwordHash === 'mock';
}

function generateToken(user: User): string {
  const payload = {
    id: user.id,
    username: user.username,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
  };
  return Buffer.from(JSON.stringify(payload)).toString('base64');
}

export default router;
