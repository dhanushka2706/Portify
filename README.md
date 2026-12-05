# 🚀 Portify – AI-Powered Portfolio Builder

**Build. Customize. Showcase.**

Portify is a modern portfolio-building platform that helps users create professional, personalized portfolios without needing to write code. Choose from multiple templates, customize your content, preview changes in real time, and publish your portfolio with a shareable link.

---

## ✨ Features

- **User Authentication** – Sign up, log in, and recover accounts using security questions.
- **Portfolio Templates** – Choose from 5 professionally designed portfolio templates.
- **Live Portfolio Editor** – Customize portfolio content with an instant preview.
- **Customizable Design** – Personalize colors, fonts, and portfolio content.
- **Portfolio Dashboard** – Manage your portfolio from a centralized dashboard.
- **Portfolio Export** – Download your portfolio as an HTML file.
- **Portfolio Publishing** – Publish portfolios with unique shareable URLs.
- **Admin Dashboard** – Manage users and portfolio templates.
- **Custom Templates** – Add and manage custom HTML/CSS portfolio templates.
- **AI Integration** – Google Gemini API integration.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend development |
| Vite 6 | Development and build tooling |
| JavaScript (ES Modules) | Application logic |
| Tailwind CSS 4 | Styling |
| Express.js | Backend server and APIs |
| MongoDB | Database |
| Google Gemini API | AI integration |
| Lucide React | Icons |
| Motion | Animations |
| Node.js | Runtime environment |

## 📁 Project Structure

```text
Portify/
│
├── public/
│
├── src/
│   ├── components/
│   │   └── PortfolioPreview.jsx
│   │
│   ├── utils/
│   │   ├── customTemplate.js
│   │   ├── exportUtils.js
│   │   └── portfolioUtils.js
│   │
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
├── server.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .env.example
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/dhanushka2706/Portify.git
```

### 2. Navigate to the Project

```bash
cd Portify
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
MONGODB_URI=mongodb://localhost:27017/portify
GEMINI_API_KEY=your_gemini_api_key
```

Replace the placeholder with your actual Google Gemini API key. Make sure MongoDB is available and configured.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## 🏗️ Build for Production

```bash
npm run build
```

## 👨‍💻 Admin Capabilities

- Admin authentication
- Manage portfolio templates
- Add custom HTML/CSS templates
- Manage user accounts through the admin interface

## 🔐 Security

- Keep API keys and database credentials private.
- Never commit `.env.local` or other secret files.
- Use `.env.example` to document required environment variables.
- Configure production database credentials securely.

## 🎯 Project Goal

Our goal is to make professional portfolio creation simple, accessible, and customizable. Portify empowers students, developers, designers, and professionals to present their skills, projects, education, and achievements through personalized portfolios.

---

## 🌟 Portify

**Your Skills. Your Story. Your Portfolio.**

Build your identity. Showcase your creativity. Make your presence count.

---

<p align="center">
  Made with ❤️ by the Portify Team
</p>
