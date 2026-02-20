# StudyFlow Pro

A modern study tracking app to help you focus and achieve your goals.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-v14%2B-green.svg)](https://nodejs.org/)

## Quick Start

```bash
git clone https://github.com/yourusername/studyflow.git
cd studyflow
npm install
npm start
```

Open `http://localhost:3000`

## Features

- **Pomodoro Timer** - Customizable focus sessions (1-120 minutes)
- **Session Tracking** - Monitor your study time and patterns
- **Goal Management** - Track your learning objectives
- **Subject Organization** - Organize studies by topic with color coding
- **Distraction Blocking** - Block websites during study mode
- **Progress Analytics** - Heatmaps, charts, and streaks
- **Achievement Badges** - 12 unlockable achievements
- **Fully Responsive** - Works on desktop, tablet, and mobile
- **Local Storage** - All data saved in your browser

## Setup

**Prerequisites**: Node.js v14+, npm, and a modern browser

1. Clone the repo
2. Run `npm install`
3. Run `npm start`
4. Visit `http://localhost:3000`

## How It Works

1. Create an account and set your daily study goal
2. Add subjects and color-code them
3. Start a study session with the Pomodoro timer
4. Track your progress with stats and achievements
5. Use distraction blocking to stay focused

## Project Layout

```
studyflow/
├── index.html      # UI (login, dashboard, timer, etc.)
├── css/style.css   # Styling & animations
├── js/script.js    # App logic & state management
├── server.js       # Express server
└── package.json    # Dependencies
```

## What Each File Does

**index.html** - All the UI components. Login, dashboard, timer interface, goals, subjects, calendar, achievements. Everything you see.

**css/style.css** - Dark theme styling with glass-morphism effects, animations, and responsive design. Uses Tailwind CSS.

**js/script.js** - The brain of the app. Handles user authentication, session timing, data storage, UI updates, and achievement tracking.

**server.js** - Simple Express server that serves the app. Runs on port 3000.

**package.json** - Node dependencies (just Express for now).

## Tech Used

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js + Express
- **Styling**: Tailwind CSS
- **Storage**: Browser LocalStorage (no database)
- **Fonts**: Google Fonts

## Achievements

12 badges to unlock as you progress:

- **First Steps** - Complete your first study session
- **Dedicated Learner** - Study 10+ hours total
- **Week Warrior** - Maintain a 7-day streak
- **Month Master** - Maintain a 30-day streak
- **Goal Getter** - Complete your first goal
- **Subject Expert** - Add 5+ subjects
- **Focus Champion** - Complete a 60+ minute session
- **Early Bird** - Study before 7 AM
- **Night Owl** - Study after 10 PM
- **Century Club** - Study 100+ hours total
- **Distraction Destroyer** - Complete 10 sessions with blocking
- **Perfectionist** - Complete 5 goals

## Browser Support

Works on Chrome, Firefox, Safari, Edge, and mobile browsers.

## Contributing

Found a bug? Want to improve it? Feel free to fork and submit a PR.

## License

MIT - Use it however you want.

## Author

**rahulinsilico** - Creator and Maintainer
