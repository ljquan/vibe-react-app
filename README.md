# Vibe Coding React Template

A modern, opinionated React template optimized for speed, aesthetics, and developer experience.

🚀 **Live Demo:** [https://ljquan.github.io/vibe-react-app](https://ljquan.github.io/vibe-react-app)

## Features

- ⚡ **Vite 7** - Next-generation frontend tooling
- ⚛️ **React 19** - The latest React with server components support ready
- 🎨 **Tailwind CSS 4** - Utility-first CSS framework with `clsx` and `tailwind-merge`
- 🛣️ **React Router 7** - Declarative routing
- 🐻 **Zustand** - Small, fast and scalable bearbones state-management
- 🧪 **Vitest + React Testing Library** - Unit and integration testing
- 🐶 **Husky + Lint-staged** - Git hooks for code quality
- 🔍 **SEO Ready** - Meta tags management with `react-helmet-async`
- 🤖 **CI/CD** - GitHub Actions workflow included
- 📐 **TypeScript** - Static type checking
- 🧹 **ESLint (Flat Config) + Prettier** - Code quality and formatting
- 🧱 **Shadcn-like Components** - Accessible UI components built with Radix UI patterns
- 📱 **Responsive Layout** - Mobile-first design

## Project Structure

```
src/
├── components/     # UI components
│   └── ui/         # Reusable UI primitives (Button, Card, etc.)
├── hooks/          # Custom React hooks
├── layouts/        # Page layouts
├── lib/            # Utility libraries
├── pages/          # Application pages
├── store/          # Global state (Zustand)
├── types/          # TypeScript type definitions
└── utils/          # Helper functions
```

## Create a New Project

You can easily initialize a new project using this template with one of the following methods.

### Option 1: Using degit (Recommended)

The easiest way to start a new project without the git history:

```bash
# Initialize a new project in 'my-app' directory
npx degit ljquan/vibe-react-app my-app

# Enter the directory
cd my-app

# Install dependencies
pnpm install

# Start development
pnpm dev
```

### Option 2: Using git clone

If you prefer to keep the git history or want to contribute to the template:

```bash
# Clone the repository
git clone https://github.com/ljquan/vibe-react-app.git my-app

# Enter the directory
cd my-app

# Remove existing git history (optional, if you want a fresh start)
rm -rf .git
git init

# Install dependencies
pnpm install
```

## Getting Started

1.  **Install dependencies:**

    ```bash
    pnpm install
    ```

2.  **Start development server:**

    ```bash
    pnpm dev
    ```

3.  **Build for production:**

    ```bash
    pnpm build
    ```

4.  **Lint and format:**

    ```bash
    pnpm lint
    pnpm format
    ```

5.  **Run tests:**

    ```bash
    pnpm test
    ```

## Best Practices

- Use **functional components** with hooks.
- Keep components small and focused.
- Use `cn()` helper for conditional classes.
- Manage global state with **Zustand** (`src/store`).
- Use **path aliases** (`@/components`, `@/hooks`, etc.) for imports.

## Documentation

- [Getting Started](docs/GETTING_STARTED.md)
- [Architecture Overview](docs/ARCHITECTURE.md)
- [Coding Standards](docs/CODING_STANDARDS.md)
- [Best Practices](docs/BEST_PRACTICES.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

## Contributing

## License

MIT
