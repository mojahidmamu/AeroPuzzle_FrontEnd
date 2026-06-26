# 🎮 AeroPuzzle Frontend

AeroPuzzle is an AI-powered browser-based hand gesture puzzle game that uses MediaPipe Hand Tracking to allow users to interact without a mouse or keyboard. This repository contains the frontend application built with React, Vite, Tailwind CSS, and DaisyUI.

---

## 🚀 Features

- 🖐️ Real-time hand tracking using MediaPipe
- 🎯 Pinch gesture detection for object interaction
- 🧩 Interactive puzzle gameplay
- 📊 Live leaderboard
- 🔐 User authentication
- 📱 Responsive UI
- ⚡ Fast performance with Vite
- 🎨 Modern UI using Tailwind CSS & DaisyUI

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|----------|
| React 19 | Frontend Framework |
| Vite | Build Tool |
| Tailwind CSS | Styling |
| DaisyUI | UI Components |
| Axios | API Requests |
| MediaPipe Tasks Vision | Hand Tracking |
| JavaScript (ES6+) | Programming Language |

---

## 📂 Project Structure

```
src/
│
├── assets/
├── components/
├── hooks/
├── pages/
├── services/
├── utils/
├── App.jsx
├── main.jsx
└── index.css
```

---

## ⚙️ Installation

### Clone the repository

```bash
git clone <repository-url>
```

Move to the frontend folder

```bash
cd frontend
```

Install dependencies

```bash
npm install
```

---

## ▶️ Run Development Server

```bash
npm run dev
```


---

## 📡 API Communication

The frontend communicates with the Express backend using Axios.

Example

```javascript
axios.get("/api/scores/leaderboard");
```

During development Vite Proxy forwards requests automatically.

---

## 🎮 Gameplay Flow

1. Open the application
2. Allow camera permission
3. Hand landmarks are detected
4. Pinch gesture selects puzzle pieces
5. Solve the puzzle
6. Score is submitted
7. Leaderboard updates

---

## 📷 MediaPipe

This project uses Google's latest

- MediaPipe Tasks Vision
- Hand Landmarker

for real-time hand gesture recognition.

---

## 📜 Available Scripts

```bash
npm run dev
```

Starts development server.

```bash
npm run build
```

Creates production build.

```bash
npm run preview
```

Preview production build.

```bash
npm run lint
```

Runs ESLint.

---

## 📈 Future Improvements

- Multiplayer Mode
- Voice Commands
- AI Difficulty Adjustment
- User Profiles
- Achievements
- Dark Mode
- Progressive Web App

---

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository

2. Create a feature branch

```bash
git checkout -b feature-name
```

3. Commit your changes

```bash
git commit -m "Added new feature"
```

4. Push

```bash
git push origin feature-name
```

5. Open a Pull Request

---

## 👨‍💻 Author

**Abdullah Al Mojahid**

Computer Science & Engineering Student

MERN Stack Developer

GitHub: https://github.com/mojahidmamu

LinkedIn: https://www.linkedin.com/in/abdullah-all-mojahid-a8a57b329/

--- 