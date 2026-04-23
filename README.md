# Maestro Process Monitor

A production-grade UiPath Coded Web Application for monitoring and managing Maestro processes in real-time. Built with React, TypeScript, and the UiPath SDK, this single-page application provides comprehensive visibility into your automation workflows.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/rahulmukherjee97/maestro-rahulapp-1)

## Features

- **Real-time Process Monitoring** - View all Maestro processes with live status updates
- **Production-Ready Architecture** - Built with enterprise-grade code quality and best practices
- **UiPath SDK Integration** - Seamless connection to UiPath Orchestrator and Maestro services
- **Responsive Design** - Modern, mobile-first UI built with Tailwind CSS
- **OAuth Authentication** - Secure PKCE-based authentication flow
- **Type-Safe Development** - Full TypeScript support with comprehensive type definitions

## Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS 4
- **Routing**: React Router v6
- **UiPath Integration**: @uipath/uipath-typescript SDK
- **Deployment**: Cloudflare Pages
- **Package Manager**: Bun

## Prerequisites

- [Bun](https://bun.sh/) (latest version)
- UiPath Cloud account with appropriate permissions
- Modern web browser (Chrome, Firefox, Safari, or Edge)

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd maestro-process-monitor
```

2. Install dependencies:

```bash
bun install
```

3. Configure environment variables:

The `.env` file is pre-configured with the following settings:

```env
VITE_UIPATH_BASE_URL=https://staging.api.uipath.com
VITE_UIPATH_ORG_NAME=devcon25
VITE_UIPATH_TENANT_NAME=Default
VITE_UIPATH_CLIENT_ID=750897d8-65e0-4796-8979-a5aafe7b9961
VITE_UIPATH_SCOPE=OR.Administration.Read OR.Assets.Read OR.Execution.Read OR.Folders OR.Jobs OR.Queues.Read OR.Tasks PIMS Traces.Api DataFabric.Data.Read DataFabric.Data.Write DataFabric.Schema.Read ConversationalAgents
```

Update these values to match your UiPath Cloud environment if needed.

## Development

Start the development server:

```bash
bun run dev
```

The application will be available at `http://localhost:3000`

### Development Commands

- `bun run dev` - Start development server with hot reload
- `bun run build` - Build for production
- `bun run preview` - Preview production build locally
- `bun run lint` - Run ESLint code quality checks

## Project Structure

```
src/
├── hooks/
│   └── useAuth.tsx          # OAuth authentication hook
├── App.tsx                  # Main application component
├── main.tsx                 # Application entry point
└── index.css                # Global styles with Tailwind

.nucleus/
└── plugin/
    └── skills/
        └── uipath-coded-apps/  # UiPath SDK documentation and patterns
```

## Authentication

The application uses PKCE OAuth flow for secure authentication with UiPath Cloud:

1. Users are presented with a sign-in screen on first visit
2. Clicking "Sign in with UiPath" redirects to UiPath OAuth
3. After successful authentication, users are redirected back to the app
4. Tokens are stored in sessionStorage and automatically refreshed

The authentication logic is handled by the `useAuth` hook in `src/hooks/useAuth.tsx`.

## Building for Production

Build the application:

```bash
bun run build
```

The production-ready files will be generated in the `dist/` directory.

Preview the production build locally:

```bash
bun run preview
```

## Deployment

### Cloudflare Pages

This application is configured for deployment on Cloudflare Pages.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/rahulmukherjee97/maestro-rahulapp-1)

#### Manual Deployment

1. Build the application:

```bash
bun run build
```

2. Deploy using Wrangler:

```bash
bunx wrangler pages deploy dist
```

#### Automatic Deployment

Connect your repository to Cloudflare Pages for automatic deployments:

1. Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Navigate to Pages
3. Click "Create a project"
4. Connect your Git repository
5. Configure build settings:
   - **Build command**: `bun run build`
   - **Build output directory**: `dist`
   - **Root directory**: `/`

The application will automatically deploy on every push to your main branch.

## UiPath SDK Usage

This application uses the `@uipath/uipath-typescript` SDK for all UiPath service interactions. Key services include:

- **Maestro Processes** - Process instance management and monitoring
- **Orchestrator Services** - Assets, Queues, Jobs, and Folders
- **Data Fabric** - Entity and ChoiceSet operations
- **Action Center** - Task management and HITL workflows

Refer to the skill documentation in `.nucleus/plugin/skills/uipath-coded-apps/` for detailed SDK usage patterns and examples.

## Configuration Files

- `vite.config.ts` - Vite build configuration with SDK-specific settings
- `uipath.json` - UiPath platform configuration
- `wrangler.jsonc` - Cloudflare Pages deployment configuration
- `tsconfig.json` - TypeScript compiler configuration
- `eslint.config.js` - Code quality and linting rules

## Best Practices

- **Never hardcode resource IDs** - Always fetch from the SDK at runtime
- **Use proper folder scoping** - Distinguish between `folderId` (number) and `folderKey` (string)
- **Implement pagination** - Use `pageSize` for all list operations
- **Handle errors gracefully** - Catch and display UiPath SDK errors appropriately
- **Type everything** - Leverage TypeScript for compile-time safety

## License

This project is private and proprietary.

## Support

For issues related to:
- **UiPath SDK**: Refer to `.nucleus/plugin/skills/uipath-coded-apps/SKILL.md`
- **Application bugs**: Open an issue in this repository
- **UiPath Cloud**: Contact UiPath Support