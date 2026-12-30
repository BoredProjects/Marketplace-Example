import express, { Request, Response } from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT),
});

interface User {
  id: number;
  username: string;
  password: string;
}

interface LoginRequestBody {
  username: string;
  password: string;
}

// POST /api/attemptLogin
app.post('/api/attemptLogin', async (req: Request<{}, {}, LoginRequestBody>, res: Response) => {
  // Express leaves req.body undefined when a request has no JSON body.
  const { username, password } = req.body ?? {};

  console.log('attempting login')

  if (!username || typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  try {
    const result = await pool.query<User>(
      'SELECT * FROM users WHERE username = $1 LIMIT 1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const user = result.rows[0];

    // users.password holds a bcrypt hash, never the password itself.
    if (!(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    return res.status(200).json({
      message: 'Login successful.',
      user: { id: user.id, username: user.username },
    });

  } catch (err) {
    console.error('attemptLogin error:', err);
    return res.status(500).json({ error: 'Database error' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));