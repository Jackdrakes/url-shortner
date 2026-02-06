const { Client } = require('pg');
require('dotenv').config();

async function setupDatabase() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Drop existing tables if they exist
    await client.query('DROP TABLE IF EXISTS clicks;');
    await client.query('DROP TABLE IF EXISTS destinations;');
    await client.query('DROP TABLE IF EXISTS links;');
    await client.query('DROP TABLE IF EXISTS users;');

    // Create users table with proper defaults
    await client.query(`
      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create links table
    await client.query(`
      CREATE TABLE links (
        id SERIAL PRIMARY KEY,
        slug VARCHAR(255) UNIQUE NOT NULL,
        "userId" INTEGER NOT NULL,
        status VARCHAR(50) DEFAULT 'active',
        "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY ("userId") REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    // Create destinations table
    await client.query(`
      CREATE TABLE destinations (
        id SERIAL PRIMARY KEY,
        "linkId" INTEGER NOT NULL,
        url TEXT NOT NULL,
        priority INTEGER DEFAULT 0,
        conditions JSONB,
        "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY ("linkId") REFERENCES links(id) ON DELETE CASCADE
      );
    `);

    // Create clicks table
    await client.query(`
      CREATE TABLE clicks (
        id SERIAL PRIMARY KEY,
        "linkId" INTEGER NOT NULL,
        country VARCHAR(100),
        device VARCHAR(100),
        referrer TEXT,
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY ("linkId") REFERENCES links(id) ON DELETE CASCADE
      );
    `);

    console.log('Database tables created successfully');
  } catch (err) {
    console.error('Error setting up database:', err);
  } finally {
    await client.end();
  }
}

setupDatabase();