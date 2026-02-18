import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const runMigrations = async () => {
  const client = await pool.connect();
  
  try {
    console.log('🚀 Running database migrations...\n');
    
    const migrationsDir = path.join(__dirname, 'migrations');
    const migrationFiles = fs.readdirSync(migrationsDir)
      .filter(file => file.endsWith('.sql'))
      .sort(); // Ensure migrations run in order
    
    for (const file of migrationFiles) {
      console.log(`📝 Running migration: ${file}`);
      
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, 'utf8');
      
      // Split by semicolon for multiple statements
      // Split by semicolon and clean up statements
      const statements = sql
        .split(';')
        .map(s => {
          // Remove comments from each statement
          const lines = s.split('\n')
            .map(line => line.trim())
            .filter(line => !line.startsWith('--') && !line.startsWith('/*'))
            .join('\n');
          return lines.trim();
        })
        .filter(s => s.length > 0);
      
      for (const statement of statements) {
        if (statement.toUpperCase().startsWith('COMMENT') || 
            statement.toUpperCase().startsWith('SELECT')) {
          continue; // Skip comments and verification queries
        }
        
        try {
          await client.query(statement);
        } catch (err) {
          // Ignore "already exists" errors
          if (!err.message.includes('already exists') && 
              !err.message.includes('duplicate')) {
            throw err;
          }
        }
      }
      
      console.log(`✅ Migration ${file} completed\n`);
    }
    
    console.log('🎉 All migrations completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
};

runMigrations();
