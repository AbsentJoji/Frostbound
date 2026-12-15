// Database: connection pool and table setup (runs once at start).
const { Pool } = require('pg');


const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: /@[^/:]+\.[^/:]+[:/]/.test(process.env.DATABASE_URL || '') ? { rejectUnauthorized: false } : false,
  max: 5,
});

async function init() {
  await pool.query(`CREATE TABLE IF NOT EXISTS club_players (
    id SERIAL PRIMARY KEY,
    google_sub TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    picture TEXT,
    created TIMESTAMPTZ NOT NULL DEFAULT now(),
    seen TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS club_results (
    id SERIAL PRIMARY KEY,
    player INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    game TEXT NOT NULL,
    win BOOLEAN NOT NULL,
    score INT,
    acc INT,
    diff TEXT,
    at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query(`ALTER TABLE club_players ADD COLUMN IF NOT EXISTS hero TEXT`);
  // usernames are unique (case-insensitive): rename any older duplicates first
  await pool.query(`UPDATE club_players p SET name = left(p.name, 18) || '-' || p.id
    WHERE EXISTS (SELECT 1 FROM club_players q WHERE lower(q.name)=lower(p.name) AND q.id < p.id)`);
  await pool.query(`CREATE UNIQUE INDEX IF NOT EXISTS club_players_name ON club_players (lower(name))`);
  await pool.query(`CREATE TABLE IF NOT EXISTS club_friends (
    a INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    b INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending',
    at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (a, b))`);
  await pool.query(`CREATE TABLE IF NOT EXISTS club_notes (
    id SERIAL PRIMARY KEY,
    player INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    kind TEXT NOT NULL, text TEXT NOT NULL, link TEXT,
    read BOOLEAN NOT NULL DEFAULT false,
    at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query(`CREATE INDEX IF NOT EXISTS club_notes_player ON club_notes(player, at DESC)`);
  await pool.query(`CREATE INDEX IF NOT EXISTS club_results_player ON club_results(player, at DESC)`);
  await pool.query(`CREATE TABLE IF NOT EXISTS club_frost (
    player INT PRIMARY KEY REFERENCES club_players(id) ON DELETE CASCADE,
    days INT NOT NULL DEFAULT 0, deepest INT NOT NULL DEFAULT 0, kills INT NOT NULL DEFAULT 0,
    achievements INT NOT NULL DEFAULT 0, play_min INT NOT NULL DEFAULT 0,
    updated TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS club_challenges (
    id SERIAL PRIMARY KEY,
    a INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    b INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    game TEXT NOT NULL, target INT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open', result INT,
    at TIMESTAMPTZ NOT NULL DEFAULT now(), done TIMESTAMPTZ)`);
  await pool.query(`CREATE INDEX IF NOT EXISTS club_challenges_b ON club_challenges(b, status)`);
  await pool.query(`CREATE TABLE IF NOT EXISTS club_ach (
    player INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    ach TEXT NOT NULL, at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (player, ach))`);
}

module.exports = { pool, init };
