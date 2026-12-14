# 🧠 EmotiCore

### Emotion-Aware Gaming & Personal Wellness Platform

EmotiCore is a web-based platform that combines interactive games, emotion-awareness concepts, and user analytics to create an engaging digital wellness experience.

The platform provides users with interactive gaming experiences, personal dashboards, and tools designed around emotional awareness and engagement.

## ✨ Features

- **User Authentication:** Sign up, login, password reset, and protected routes.
- **Interactive Games:** Focus Flow, Mindful Escape, Color Harmony, Memory Matrix, and other gaming experiences.
- **Personal Dashboard:** View gameplay activity and performance summaries.
- **Analytics:** Explore game performance, statistics, and emotion-related visualizations.
- **Theme Support:** Switch between light and dark modes.
- **Calibration Interface:** Camera and microphone permission setup.
- **Responsive UI:** Interface designed for different screen sizes.
- **Guest Demo:** Try the Demo experience without going through the regular authentication flow.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | CSS3 |
| Backend Services | Supabase |
| Routing | React Router |
| Version Control | Git & GitHub |
| Deployment | Vercel |

## 📁 Project Structure

```text
my-react-app/
│
├── public/
├── src/
│   ├── components/
│   │   ├── EmotionMonitor.jsx
│   │   ├── Footer.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── ThemeToggle.jsx
│   │
│   ├── context/
│   │   └── ThemeContext.jsx
│   │
│   ├── pages/
│   │   ├── About.jsx
│   │   ├── AnalyticsPage.jsx
│   │   ├── Auth.jsx
│   │   ├── Calibration.jsx
│   │   ├── ColorHarmony.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Demo.jsx
│   │   ├── FocusFlow.jsx
│   │   ├── GameArenaPage.jsx
│   │   ├── Home.jsx
│   │   ├── MemoryMatrix.jsx
│   │   ├── MindfulEscape.jsx
│   │   ├── ResetPassword.jsx
│   │   └── SettingsPage.jsx
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── index.html
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

1. Clone the repository:

```bash
git clone https://github.com/anupama-algo/EmotiCore.git
```

2. Navigate to the project directory:

```bash
cd EmotiCore
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in your terminal.

## 🎨 UI Highlights

- Glassmorphism-inspired interface
- Modern gradients and visual elements
- Light and dark theme support
- Interactive dashboard and gaming interfaces

## 🔐 Backend Integration

EmotiCore uses Supabase for backend-related functionality, including authentication and game-session data operations.

Configure the required Supabase settings before running features that depend on the backend.

## 🌐 Deployment

The project is deployed using Vercel.

**Live Demo:** https://emoticore.vercel.app/

## 👩‍💻 Development

This project is being developed as an ongoing learning and software engineering project, with a focus on frontend development, backend integration, database concepts, and maintainable code organization.

## 📌 Future Improvements

- Further development of emotion-analysis capabilities
- Enhanced analytics and personalized insights
- Additional interactive games
- Improved user experience and accessibility

