# PhantomForge - Quick Start Guide

Get PhantomForge running in 5 minutes!

## Prerequisites

- Node.js 18+
- MySQL 8.0+
- npm

## Installation

```bash
# 1. Install dependencies
npm install
cd webapp && npm install && cd ..

# 2. Setup database
mysql -u root -p -e "CREATE DATABASE phantom_forge;"

# 3. Configure environment
cp .env.example .env
# Edit .env with your database credentials

# 4. Run migrations
npm run build
npm run db:setup -- --seed

# 5. Start servers
# Terminal 1:
npm run dev

# Terminal 2:
cd webapp && ng serve
```

## Access

- Frontend: http://localhost:4200
- Backend API: http://localhost:3000
- Test Login: test@phantomforge.com / password123

## Create Your First Haunted Site

1. Login with test credentials
2. Click "Summon New Site"
3. Choose a theme (Geocities, BBS, or Neon)
4. Enter a prompt: "A haunted tea shop"
5. Click "Generate"
6. Watch the magic happen! ✨👻

## Themes

- **Geocities**: Animated GIFs, rainbow text, retro vibes
- **BBS**: Terminal aesthetics, ANSI art, green-on-black
- **Neon**: Cyberpunk glow, purple gradients, 90s nostalgia

## Troubleshooting

**Database connection failed?**
```bash
# Check MySQL is running
mysql -u root -p -e "SELECT 1"
```

**Port already in use?**
```bash
# Change PORT in .env
PORT=3001
```

**Build errors?**
```bash
rm -rf node_modules dist
npm install
npm run build
```

## Next Steps

- Customize themes in `src/services/AIGhostwriterService.ts`
- Add your own steering rules in `.kiro/steering/`
- Create custom hooks in `.kiro/hooks/`
- Deploy to production (see SETUP.md)

## Documentation

- Full setup: `SETUP.md`
- Hackathon submission: `HACKATHON_SUBMISSION.md`
- API docs: `README.md`

## Support

Having issues? Check the logs:
- Backend: Console output from `npm run dev`
- Frontend: Browser console (F12)
- Database: `mysql -u root -p -e "SHOW PROCESSLIST"`

---

Happy haunting! 👻🎃
