# Steering: Code Structure & Organization

## CSS Approach

- **Primary**: Utility-first approach
- Use inline styles sparingly
- Organize CSS by component/section
- Keep selectors simple and specific
- Maximum specificity: 2 levels deep

## File Organization

```
src/
├── config/         # Configuration files
├── models/         # TypeScript interfaces
├── repositories/   # Database layer
├── services/       # Business logic
├── routes/         # API endpoints
├── middleware/     # Express middleware
├── utils/          # Helper functions
└── websocket/      # WebSocket handlers
```

## Naming Conventions

- **Files**: kebab-case (e.g., `generator-service.ts`)
- **Classes**: PascalCase (e.g., `GeneratorService`)
- **Functions**: camelCase (e.g., `generateSite`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `MAX_FILE_SIZE`)
- **Interfaces**: PascalCase (e.g., `Microsite`)

## Code Style

- Use TypeScript strict mode
- Prefer `const` over `let`
- Use async/await over promises
- Always handle errors explicitly
- Add JSDoc comments for public APIs

## File Size Limits

- **JavaScript**: 50KB maximum per file
- **CSS**: No hard limit, but keep modular
- **HTML**: Generated files should be under 100KB
- **Images**: Compress to under 500KB

## Import Order

1. External dependencies
2. Internal modules (config, models)
3. Services and repositories
4. Utilities
5. Types

## Error Handling

- Use custom `AppError` class
- Always provide meaningful error messages
- Log errors with context
- Never expose internal errors to clients

## Testing

- Co-locate tests with source files
- Use descriptive test names
- Follow AAA pattern (Arrange, Act, Assert)
- Mock external dependencies

## Performance

- Cache expensive operations
- Use database indexes
- Implement pagination for lists
- Limit concurrent operations
- Set appropriate timeouts
