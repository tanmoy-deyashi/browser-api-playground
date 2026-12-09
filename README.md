# Browser API Playground

A full-stack, interactive learning platform designed to explore,
understand, implement, and experiment with modern browser APIs,
web storage mechanisms, authentication, caching, background
processing, browser security, and Progressive Web Applications.

The project focuses on practical implementations using native
JavaScript APIs, React, Node.js, and Express.js.

---

## Project Objectives

- Understand how modern browsers work internally.
- Explore native JavaScript browser APIs.
- Understand Chrome DevTools and its Application panel.
- Implement client-side and server-side storage mechanisms.
- Understand browser security and authentication.
- Explore offline-first application development.
- Implement Progressive Web Application (PWA) features.
- Understand browser caching and performance optimization.
- Explore browser extensions and background processing.
- Understand real-world use cases of browser technologies.
- Build practical knowledge for software engineering interviews.

---

## Technology Stack

### Frontend

- JavaScript (ES6+)
- React
- Vite
- Material UI
- Material UI Icons
- React Router DOM
- Axios
- Native Browser APIs

### Backend

- Node.js
- Express.js
- Express Session
- Cookie Parser
- Helmet
- CORS
- Node.js Crypto

### Database and Infrastructure

- MySQL (Planned)
- Redis (Planned)
- Docker
- Docker Compose
- Nginx (Planned)

### Development Tools

- Visual Studio Code
- Chrome DevTools
- Postman
- Git
- ESLint
- npm

---

## Application Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]

    B --> C[Native Browser APIs]
    B --> D[Vite Proxy]
    B --> E[Browser DevTools]

    C --> F[Browser Storage]
    C --> G[Service Workers]
    C --> H[Browser Communication]
    C --> I[Performance APIs]

    F --> J[Local Storage]
    F --> K[Session Storage]
    F --> L[Cookies]
    F --> M[IndexedDB]
    F --> N[Cache Storage]

    D --> O[Express Backend]

    O --> P[Authentication]
    O --> Q[REST APIs]
    O --> R[Session Management]

    O -. Planned .-> S[MySQL]
    R -. Planned .-> T[Redis]
```

---

## Features and Implementation Roadmap

### 1. Dashboard

- [x] Application overview
- [x] Browser information
- [x] Browser API compatibility detection
- [x] Network connectivity status
- [x] Secure context detection
- [x] Dark and light themes
- [x] Responsive navigation
- [x] Browser storage estimation

### 2. Browser Storage

- [x] Local Storage
- [x] Session Storage
- [x] Cookies
- [x] IndexedDB
- [x] Cache Storage
- [ ] Storage Manager API
- [ ] Storage Buckets API
- [ ] Persistent Storage
- [ ] Storage Quota Management
- [ ] Browser Extension Storage

### 3. Authentication and Security

- [x] Server-side HttpOnly Cookies
- [x] Cookie-based Authentication
- [x] Server-side Session Management
- [x] Authentication Middleware
- [x] Protected API Endpoints
- [x] Session Restoration
- [ ] JWT Authentication
- [ ] Access and Refresh Tokens
- [ ] Redis Session Management
- [ ] MySQL-based Authentication
- [ ] Role-based Access Control
- [ ] CSRF Protection Demonstration
- [ ] API Rate Limiting
- [ ] Content Security Policy Demonstration
- [ ] OAuth 2.0
- [ ] OpenID Connect
- [ ] Web Authentication API (WebAuthn)
- [ ] Credential Management API

### 4. Progressive Web Applications

- [ ] Web App Manifest
- [ ] Service Workers
- [ ] Service Worker Lifecycle
- [ ] Application Installation
- [ ] Offline Application Support
- [ ] Offline Fallback Pages
- [ ] Application Update Management
- [ ] Cache Version Management

### 5. Background Processing

- [ ] Background Sync API
- [ ] Background Fetch API
- [ ] Periodic Background Sync API
- [ ] Web Workers
- [ ] Shared Workers
- [ ] Background Task Management
- [ ] Web Locks API

### 6. Communication and Notifications

- [ ] Notifications API
- [ ] Push Messaging API
- [ ] Broadcast Channel API
- [ ] Channel Messaging API
- [ ] WebSocket API
- [ ] Server-Sent Events (SSE)
- [ ] Window.postMessage()
- [ ] Cross-tab Communication
- [ ] WebRTC
- [ ] WebMCP

### 7. Browser Performance

- [ ] Performance API
- [ ] Navigation Timing API
- [ ] Resource Timing API
- [ ] User Timing API
- [ ] Performance Observer API
- [ ] Back/Forward Cache (bfcache)
- [ ] Speculative Loads
- [ ] Speculation Rules API
- [ ] Long Tasks API
- [ ] Core Web Vitals

### 8. Advanced Browser APIs

- [ ] Payment Request API
- [ ] Payment Handler API
- [ ] Reporting API
- [ ] Clipboard API
- [ ] File API
- [ ] File System Access API
- [ ] Geolocation API
- [ ] Permissions API
- [ ] Intersection Observer API
- [ ] Mutation Observer API
- [ ] Resize Observer API
- [ ] History API
- [ ] Navigation API
- [ ] Web Share API
- [ ] Screen Wake Lock API
- [ ] Fullscreen API
- [ ] Page Visibility API
- [ ] Web Crypto API

### 9. Browser Privacy and Security

- [ ] Private State Tokens
- [ ] Bounce Tracking Mitigations
- [ ] Device Bound Session Credentials
- [ ] Third-party Cookie Restrictions
- [ ] Cookie Partitioning (CHIPS)
- [ ] Storage Access API
- [ ] Cross-Origin Resource Sharing (CORS)
- [ ] Same-Origin Policy
- [ ] Cross-Origin Isolation
- [ ] Trusted Types
- [ ] Permissions Policy
- [ ] Browser Privacy and Advertising APIs

### 10. Browser Extensions

- [ ] Chrome Extension Manifest V3
- [ ] Extension Popup
- [ ] Content Scripts
- [ ] Extension Service Workers
- [ ] Chrome Storage API
- [ ] Extension Messaging
- [ ] Chrome Tabs API
- [ ] Chrome Alarms API
- [ ] Chrome Notifications API
- [ ] Chrome DevTools Extensions

### 11. Backend and Infrastructure

- [x] Express.js Backend
- [x] REST API Integration
- [x] Cookie Management
- [x] Session Management
- [ ] MySQL Integration
- [ ] Redis Integration
- [ ] Centralized Logging
- [ ] Request Validation
- [ ] API Documentation
- [ ] Database Migrations
- [ ] Docker Configuration
- [ ] Nginx Reverse Proxy
- [ ] HTTPS Configuration
- [ ] CI/CD Pipeline
- [ ] Automated Testing

> Checked items indicate modules for which implementation has
> been introduced. Local testing and production readiness
> must be verified separately.

---

## Project Structure

```text
browser-api-playground/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── routes/
│   ├── services/
│   ├── utilities/
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── browser-extension/
│
├── docs/
│
├── frontend/
│   ├── public/
│   │   ├── icons/
│   │   ├── favicon.svg
│   │   ├── manifest.json
│   │   └── service-worker.js
│   │
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── config/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── theme/
│   │   ├── utilities/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── eslint.config.js
│   ├── vite.config.js
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
├── AGENTS.md
├── docker-compose.yml
└── README.md
```

---

## Prerequisites

Ensure the following tools are installed before running
the application:

- Node.js
- npm
- Git
- Google Chrome or another Chromium-based browser
- Docker Desktop (for future containerized services)
- Postman (optional)

Use a Node.js version compatible with the installed
Vite and backend dependencies.

Verify the installation:

```bash
node --version
npm --version
git --version
docker --version
```

---

## Getting Started

### 1. Navigate to the Project

```bash
cd browser-api-playground
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Start the Backend

```bash
npm run dev
```

Default backend URL:

```text
http://localhost:5000
```

### 4. Install Frontend Dependencies

Open a separate terminal.

```bash
cd frontend
npm install
```

### 5. Start the Frontend

```bash
npm run dev
```

Default frontend URL:

```text
http://localhost:5173
```

### 6. Build the Frontend

```bash
npm run build
```

### 7. Preview the Production Build

```bash
npm run preview
```

### 8. Run ESLint

```bash
npm run lint
```

---

## Application Ports

| Service | Port | Status |
|---|---:|---|
| React / Vite | 5173 | Development |
| Express API | 5000 | Development |
| MySQL | 3306 | Planned |
| Redis | 6379 | Planned |
| Nginx HTTP | 80 | Planned |
| Nginx HTTPS | 443 | Planned |

Ports may be changed through the application configuration.

---

## Browser Storage Comparison

| Feature | Local Storage | Session Storage | Cookies | IndexedDB | Cache Storage |
|---|---|---|---|---|---|
| Data Type | String | String | String | Structured | Request/Response |
| Asynchronous | No | No | Depends on API | Yes | Yes |
| Persistent | Yes | Tab Session | Configurable | Yes | Yes |
| Automatic HTTP Transmission | No | No | Yes | No | No |
| Transactions | No | No | No | Yes | No |
| Indexes | No | No | No | Yes | No |
| HttpOnly Support | No | No | Yes | No | No |
| Typical Use | Preferences | Temporary Data | Authentication | Offline Data | Caching |

Browser storage limits, eviction policies, and API support
vary depending on the browser and device.

---

## Chrome DevTools

Chrome DevTools is an essential part of this project.

Open DevTools using:

```text
F12
```

Or:

```text
Ctrl + Shift + I
```

### Application Panel

The Application panel allows developers to inspect and
manage browser storage and application-related features.

```text
Application
│
├── Application
│   ├── Manifest
│   ├── Service Workers
│   └── Storage
│
├── Storage
│   ├── Local Storage
│   ├── Session Storage
│   ├── Extension Storage
│   ├── IndexedDB
│   ├── Cookies
│   ├── Private State Tokens
│   ├── Cache Storage
│   └── Storage Buckets
│
├── Background Services
│   ├── Background Fetch
│   ├── Background Sync
│   ├── Bounce Tracking Mitigations
│   ├── Notifications
│   ├── Payment Handler
│   ├── Periodic Background Sync
│   ├── Push Messaging
│   ├── Reporting API
│   └── Speculative Loads
│
└── Frames
```

The available sections may vary depending on the Chrome
version, browser configuration, and experimental features.

### Other DevTools Panels

| Panel | Purpose |
|---|---|
| Elements | Inspect and modify DOM and CSS |
| Console | Execute JavaScript and inspect logs |
| Sources | Debug JavaScript and inspect source files |
| Network | Inspect HTTP requests and responses |
| Performance | Analyze application performance |
| Memory | Analyze memory usage and leaks |
| Application | Inspect storage and browser services |
| Security | Inspect connection security |
| Lighthouse | Audit performance and accessibility |

---

## Browser API Learning Approach

Every module should follow a consistent learning structure:

1. Introduction to the browser API.
2. Purpose and real-world use cases.
3. Browser compatibility and limitations.
4. Architecture and internal working mechanism.
5. Native JavaScript implementation.
6. React-based interactive demonstration.
7. Backend integration, where applicable.
8. Chrome DevTools inspection.
9. Error handling and edge cases.
10. Security considerations.
11. Performance considerations.
12. Testing and validation.
13. Advantages and disadvantages.
14. Comparison with alternative technologies.
15. Interview questions and answers.

The objective is to understand the underlying technology
rather than relying entirely on third-party libraries.

---

## Development Principles

### Frontend

- Use reusable React components.
- Prefer native browser APIs for demonstrations.
- Keep business logic separate from UI components.
- Use custom hooks for reusable stateful logic.
- Use centralized API services.
- Provide loading, success, and error states.
- Support responsive layouts.
- Support dark and light themes.
- Handle unsupported browser APIs gracefully.
- Follow accessibility best practices.
- Avoid unnecessary third-party dependencies.

### Backend

- Follow a modular Express.js architecture.
- Separate routes, controllers, services, and middleware.
- Validate incoming request payloads.
- Use appropriate HTTP status codes.
- Implement centralized error handling.
- Avoid exposing sensitive information.
- Use secure authentication mechanisms.
- Maintain consistent API response structures.
- Implement appropriate logging and monitoring.

### Code Quality

- Follow consistent naming conventions.
- Use meaningful variable and function names.
- Avoid unnecessary code duplication.
- Prefer small, reusable functions.
- Follow separation of concerns.
- Document complex business logic.
- Remove unused imports and dependencies.
- Follow ESLint recommendations.
- Write maintainable and testable code.

---

## Security Guidelines

- Never commit environment files or credentials.
- Never expose API keys, passwords, or session identifiers.
- Never store passwords in browser storage.
- Prefer HttpOnly cookies for session identifiers.
- Use Secure cookies in production.
- Use HTTPS in production.
- Implement appropriate SameSite cookie policies.
- Validate and sanitize untrusted input.
- Protect against XSS and CSRF attacks.
- Use parameterized database queries.
- Implement authentication and authorization.
- Regenerate session identifiers after authentication.
- Invalidate server-side sessions during logout.
- Avoid caching sensitive or authenticated responses.
- Implement appropriate API rate limiting.
- Keep application dependencies updated.
- Avoid logging sensitive request data.
- Follow OWASP security recommendations.

Detailed AI-assisted development and repository security
rules are maintained in the root AGENTS.md file.

---

## Browser Compatibility

This project primarily targets modern Chromium-based
browsers, including Google Chrome and Microsoft Edge.

Where applicable, modules should also support:

- Mozilla Firefox
- Apple Safari
- Other modern browsers

Some browser APIs are experimental, deprecated, restricted,
or unavailable on certain platforms.

API availability must be checked before usage.

Example:

```javascript
if ("indexedDB" in window) {
    console.log("IndexedDB is supported");
} else {
    console.log("IndexedDB is not supported");
}
```

Certain APIs require:

- HTTPS or a trusted local development context.
- Explicit user permission.
- User interaction.
- An active Service Worker.
- Specific browser settings.
- Browser-specific experimental features.

Browser security restrictions should not be bypassed
simply to make a demonstration work.

---

## Testing Strategy

Each module should be tested under relevant conditions:

- Normal browser mode
- Incognito or private browsing mode
- Multiple browser tabs
- Multiple browser windows
- Page refresh
- Browser restart
- Backend restart
- Online mode
- Offline mode
- Slow network conditions
- Expired authentication sessions
- Invalid request payloads
- Permission granted
- Permission denied
- Unsupported browser APIs
- Storage quota limitations
- Cleared browser storage
- Concurrent requests

### Future Automated Testing

- Unit Testing
- Component Testing
- Integration Testing
- API Testing
- End-to-End Testing
- Security Testing
- Performance Testing

---

## Documentation

The docs directory contains detailed documentation
for individual modules.

Recommended documentation structure:

```text
docs/
├── browser-storage.md
├── indexeddb.md
├── cache-storage.md
├── cookies.md
├── authentication.md
├── service-workers.md
├── progressive-web-apps.md
├── background-processing.md
├── notifications.md
├── push-messaging.md
├── browser-performance.md
├── browser-security.md
├── browser-extensions.md
├── mysql.md
├── redis.md
├── docker.md
└── interview-questions.md
```

Documentation will be added progressively as each
module is implemented.

---

## Git Commit Conventions

Use Conventional Commits for consistent commit messages.

| Prefix | Purpose |
|---|---|
| feat | Introduce a new feature |
| fix | Fix a bug |
| docs | Update documentation |
| refactor | Restructure existing code |
| style | Formatting changes |
| test | Add or update tests |
| chore | Maintenance tasks |
| perf | Improve performance |
| build | Update build configuration |
| ci | Update CI/CD configuration |
| security | Security-related changes |

Examples:

```text
feat(storage): implement local storage playground

feat(indexeddb): add CRUD operations and indexes

feat(cache): implement browser caching strategies

feat(auth): implement cookie-based authentication

fix(session): resolve session restoration issue

docs(readme): update project documentation

refactor(api): centralize HTTP request handling

security(auth): implement session fixation protection
```

---

## Future Enhancements

- Complete browser API playground modules.
- Implement offline-first application architecture.
- Introduce MySQL-based persistent storage.
- Introduce Redis-based caching and session management.
- Implement WebSocket communication.
- Implement real-time notifications.
- Develop a companion Chrome browser extension.
- Implement Docker-based development infrastructure.
- Introduce centralized application logging.
- Implement application monitoring.
- Add automated testing.
- Implement CI/CD pipelines.
- Introduce production-ready HTTPS configuration.
- Add interactive architecture visualizations.
- Add browser API interview preparation materials.
- Explore emerging web platform capabilities.

---

## Learning Resources

### Browser APIs

- [MDN Web Docs](https://developer.mozilla.org/)
- [Chrome for Developers](https://developer.chrome.com/)
- [web.dev](https://web.dev/)
- [JavaScript.info](https://javascript.info/)
- [Can I Use](https://caniuse.com/)
- [WHATWG](https://whatwg.org/)
- [W3C](https://www.w3.org/)

### Frontend

- [React](https://react.dev/)
- [Vite](https://vite.dev/)
- [Material UI](https://mui.com/)
- [React Router](https://reactrouter.com/)
- [Axios](https://axios-http.com/)

### Backend and Infrastructure

- [Node.js](https://nodejs.org/)
- [Express.js](https://expressjs.com/)
- [MySQL](https://dev.mysql.com/doc/)
- [Redis](https://redis.io/docs/latest/)
- [Docker](https://docs.docker.com/)
- [Nginx](https://nginx.org/en/docs/)

### Security

- [OWASP](https://owasp.org/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [PortSwigger Web Security Academy](https://portswigger.net/web-security)

---

## Project Status

**Active Development**

This project is continuously evolving as new browser APIs,
backend technologies, security mechanisms, and modern web
development concepts are explored.

The implementation is intended primarily for learning,
experimentation, technical research, and practical
software engineering development.

Individual modules may require additional testing,
security hardening, and infrastructure configuration
before being used in production environments.

---

## Author

**Tanmoy Deyashi**

Software Engineering | Full-Stack Development |
Browser Technologies | Backend Engineering |
Application Security | System Design

---

## Disclaimer

This project is intended for educational and experimental
purposes.

Experimental browser APIs may change, become deprecated,
or be removed in future browser versions.

Demonstration credentials, development configurations,
and in-memory session stores must not be used directly
in production environments.