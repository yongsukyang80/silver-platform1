import { Pool, PoolConfig } from 'pg';
import { createClient } from 'redis';

// PostgreSQL configuration
const dbConfig: PoolConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'silver_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  max: 20, // maximum number of clients in the pool
  idleTimeoutMillis: 30000, // how long a client is allowed to remain idle
  connectionTimeoutMillis: 2000, // how long to wait for a connection
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
};

// Create PostgreSQL connection pool
export const pool = new Pool(dbConfig);

// Test PostgreSQL connection
pool.on('connect', () => {
  console.log('🐘 Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('💥 PostgreSQL connection error:', err);
  process.exit(-1);
});

// Redis configuration
const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
  retryDelayOnFailover: 100,
  enableReadyCheck: false,
  maxRetriesPerRequest: null,
};

// Create Redis client
export const redisClient = createClient({
  socket: {
    host: redisConfig.host,
    port: redisConfig.port,
  },
  password: redisConfig.password,
});

// Connect to Redis
redisClient.on('connect', () => {
  console.log('🔴 Connected to Redis cache');
});

redisClient.on('error', (err) => {
  console.error('💥 Redis connection error:', err);
});

// Initialize Redis connection
redisClient.connect().catch((err) => {
  console.error('Failed to connect to Redis:', err);
});

// Test database connection
export const testConnection = async () => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    console.log('✅ Database connection successful:', result.rows[0]);
    client.release();
  } catch (err) {
    console.error('❌ Database connection failed:', err);
    throw err;
  }
};

// Graceful shutdown
export const closeConnections = async () => {
  try {
    await pool.end();
    await redisClient.quit();
    console.log('🔌 Database connections closed');
  } catch (err) {
    console.error('Error closing database connections:', err);
  }
};
