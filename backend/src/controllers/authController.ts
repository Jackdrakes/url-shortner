import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../utils/db';

export interface User {
  id: number;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}

export const register = async (req: Request, res: Response) => {
  try {
    console.log('Register request received:', req.body);
    const { email, password } = req.body;

    // Check if user already exists
    console.log('Checking if user exists...');
    const existingUserResult = await db.query(
      'SELECT id, email, password, "createdAt", "updatedAt" FROM users WHERE email = $1',
      [email]
    );
    console.log('Existing user query result:', existingUserResult.rowCount);

    // Map the returned columns to our User interface
    const existingUsers = existingUserResult.rows.map(row => ({
      id: row.id,
      email: row.email,
      password: row.password,
      createdAt: row["createdAt"],
      updatedAt: row["updatedAt"]
    })) as User[];

    if (existingUsers.length > 0) {
      console.log('User already exists');
      res.status(400).json({ message: 'User already exists' });
      return;
    }

    // Hash password
    console.log('Hashing password...');
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    console.log('Creating new user...');
    const newUserResult = await db.query(
      'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email, "createdAt", "updatedAt"',
      [email, hashedPassword]
    );
    console.log('New user insert result:', newUserResult.rowCount);

    if (newUserResult.rows.length === 0) {
      console.log('No user was created');
      res.status(500).json({ message: 'Failed to create user' });
      return;
    }

    // Map the returned columns to our User interface
    const newUsers = newUserResult.rows.map(row => ({
      id: row.id,
      email: row.email,
      password: row.password, // This won't be populated from the INSERT, but keeping for interface
      createdAt: row["createdAt"],
      updatedAt: row["updatedAt"]
    })) as User[];
    
    const newUser = newUsers[0];
    console.log('New user created:', newUser);

    // Generate JWT token
    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: newUser.id, email: newUser.email }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Find user
    const userResult = await db.query(
      'SELECT id, email, password, "createdAt", "updatedAt" FROM users WHERE email = $1',
      [email]
    );

    // Map the returned columns to our User interface
    const users = userResult.rows.map(row => ({
      id: row.id,
      email: row.email,
      password: row.password,
      createdAt: row["createdAt"],
      updatedAt: row["updatedAt"]
    })) as User[];

    if (users.length === 0) {
      res.status(400).json({ message: 'Invalid credentials' });
      return;
    }

    const user = users[0];

    // Compare passwords
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(400).json({ message: 'Invalid credentials' });
      return;
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, email: user.email }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};