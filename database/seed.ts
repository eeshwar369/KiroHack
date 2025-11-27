import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';
import { getDatabasePool } from '../src/config/database';

async function seedDatabase() {
  const pool = getDatabasePool();
  
  try {
    console.log('Seeding database...\n');
    
    // Create test user
    const userId = uuidv4();
    const passwordHash = await bcrypt.hash('password123', 10);
    
    await pool.query(
      'INSERT INTO users (id, email, username, password_hash) VALUES (?, ?, ?, ?)',
      [userId, 'test@phantomforge.com', 'testuser', passwordHash]
    );
    
    console.log('✓ Test user created (email: test@phantomforge.com, password: password123)');
    
    // Create sample microsites
    const themes = ['geocities', 'bbs', 'neon'];
    const prompts = [
      'A haunted tea shop with vintage vibes',
      'Spooky BBS terminal for ghost hunters',
      'Neon-lit cemetery with 90s aesthetic'
    ];
    
    for (let i = 0; i < 3; i++) {
      const micrositeId = uuidv4();
      await pool.query(
        'INSERT INTO microsites (id, user_id, theme, prompt, status) VALUES (?, ?, ?, ?, ?)',
        [micrositeId, userId, themes[i], prompts[i], 'ready']
      );
    }
    
    console.log('✓ Sample microsites created');
    console.log('\n✓ Database seeding completed successfully');
  } catch (error) {
    console.error('✗ Seeding failed:', error);
    throw error;
  }
}

export { seedDatabase };
