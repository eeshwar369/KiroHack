# PhantomForge Setup Guide

## Complete Installation Instructions

### Step 1: Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd webapp
npm install
cd ..
```

### Step 2: Setup MySQL Database

```bash
# Create database
mysql -u root -p

# In MySQL prompt:
CREATE DATABASE phantom_forge;
CREATE USER 'phantom_user'@'localhost' IDENTIFIED BY 'phantom_pass';
GRANT ALL PRIVILEGES ON phantom_forge.* TO 'phantom_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### Step 3: Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env file with your settings:
# - DB_USER=phantom_user
# - DB_PASSWORD=phantom_pass
# - JWT_SECRET=your_random_secret_key_here
```

### Step 4: Run Database Migrations

```bash
# Build TypeScript
npm run build

# Run migrations
npm run db:setup

# Optional: Seed with test data
npm run db:setup -- --seed
```

### Step 5: Start Development

```bash
# Terminal 1: Backend
npm run dev

# Terminal 2: Frontend
cd webapp
ng serve
```

Visit: http://localhost:4200

### Step 6: Test Login

If you seeded the database:
- Email: test@phantomforge.com
- Password: password123

## Production Deployment

### Backend

```bash
# Build
npm run build

# Set environment variables
export NODE_ENV=production
export DB_HOST=your_db_host
export DB_USER=your_db_user
export DB_PASSWORD=your_db_password
export JWT_SECRET=your_production_secret

# Start
npm start
```

### Frontend

```bash
cd webapp

# Build for production
ng build --configuration production

# Deploy dist/webapp folder to your hosting
```

## Docker Deployment (Optional)

```bash
# Build and run with Docker Compose
docker-compose up -d
```

## Troubleshooting

### Database Connection Issues

```bash
# Check MySQL is running
mysql -u root -p -e "SELECT 1"

# Verify database exists
mysql -u root -p -e "SHOW DATABASES LIKE 'phantom_forge'"
```

### Port Already in Use

```bash
# Change PORT in .env file
PORT=3001

# Or kill process on port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac:
lsof -ti:3000 | xargs kill -9
```

### TypeScript Build Errors

```bash
# Clean and rebuild
rm -rf dist node_modules
npm install
npm run build
```

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm run test:watch
```

## API Testing

Use the provided Postman collection or test with curl:

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","username":"testuser","password":"password123"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Create microsite (use token from login)
curl -X POST http://localhost:3000/api/microsites \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"theme":"geocities","prompt":"A haunted tea shop"}'
```

## Next Steps

1. Customize themes in `src/services/AIGhostwriterService.ts`
2. Add MCP connector implementations in `tools/mcp-servers/`
3. Configure deployment tokens for Vercel/Netlify
4. Add custom steering rules in `.kiro/steering/`
5. Create additional agent hooks in `.kiro/hooks/`

## Support

For issues, check:
- Database logs: `mysql -u root -p -e "SHOW PROCESSLIST"`
- Application logs: Check console output
- Network: Ensure ports 3000 (backend) and 4200 (frontend) are open

## License

MIT - See LICENSE file
