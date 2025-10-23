# 🗣️ DebatoAI — AI-Powered Debate & Rebuttal Platform

An interactive web platform for live debates enhanced by AI-assisted argument generation, rebuttals, and fact-checking.  
Built with **React + Vite**, integrated with **Supabase**, and ready to deploy on any modern hosting platform.

---

## 🚀 Features

- 🤖 **AI-Generated Arguments & Rebuttals** – Generate persuasive, context-aware debate responses.
- 🧠 **Real-Time Fact-Checking** – Verify claims using integrated or mock AI fact-check APIs.
- 🪶 **Live Debate Room** – Engage with human or AI opponents in structured debate rounds.
- 🎛️ **Customizable Difficulty & Categories** – Choose topics, levels, and opponent types.
- 📊 **Dashboard & History** – Track debates, scores, and arguments.
- 🧩 **Plug-and-Play Integration** – Compatible with any LLM or API of your choice.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-------------|
| Frontend | React + Vite + TypeScript |
| Backend (Functions) | Supabase Edge Functions / Mock APIs |
| Database | Supabase (PostgreSQL) |
| Hosting | Vercel / Netlify / Static Host |
| Styling | Tailwind CSS |
| Authentication | Supabase Auth |

---

## ⚙️ Installation & Setup

1️⃣ Clone the Repository
```bash
git clone https://github.com/your-username/debatoai.git
cd debatoai

2️⃣ Install Dependencies
bash
Copy code
npm install


3️⃣ Create .env File
Add your environment variables in a new .env file:

bash
Copy code
VITE_SUPABASE_URL=<your-supabase-url>
VITE_SUPABASE_ANON_KEY=<your-supabase-anon-key>
VITE_OPENAI_API_KEY=<your-api-key>  # if using OpenAI or similar


4️⃣ Run Locally
bash
Copy code
npm run dev
Then open → http://localhost:5173
```

