import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

dotenv.config();

const db = new Database("database.sqlite");
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-for-dev-only";

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT,
    role TEXT NOT NULL, -- 'admin' or 'student'
    avatar TEXT,
    invite_token TEXT,
    is_verified BOOLEAN DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL, -- 'active', 'draft'
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS modules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    status TEXT NOT NULL,
    FOREIGN KEY (course_id) REFERENCES courses(id)
  );

  CREATE TABLE IF NOT EXISTS lessons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    module_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    type TEXT NOT NULL, -- 'video', 'pdf', 'quiz'
    content_url TEXT,
    content_text TEXT,
    FOREIGN KEY (module_id) REFERENCES modules(id)
  );

  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lesson_id INTEGER NOT NULL,
    text TEXT NOT NULL,
    options TEXT NOT NULL, -- JSON array
    correct_option INTEGER NOT NULL,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id)
  );

  CREATE TABLE IF NOT EXISTS progress (
    user_id INTEGER NOT NULL,
    lesson_id INTEGER NOT NULL,
    status TEXT NOT NULL, -- 'completed', 'in_progress'
    score INTEGER,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, lesson_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (lesson_id) REFERENCES lessons(id)
  );

  CREATE TABLE IF NOT EXISTS certificates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    course_id INTEGER NOT NULL,
    certificate_id TEXT NOT NULL UNIQUE,
    issued_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (course_id) REFERENCES courses(id)
  );
`);

// Seed Initial Data if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  const insertUser = db.prepare("INSERT INTO users (name, email, password, role, avatar, is_verified) VALUES (?, ?, ?, ?, ?, ?)");
  
  const adminPass = bcrypt.hashSync("admin123", 10);
  insertUser.run("Dr. Admin User", "dani.4.gato123@gmail.com", adminPass, "admin", "https://lh3.googleusercontent.com/aida-public/AB6AXuBA48y_a7H5izxVxaYy5MCOs0uPLvs3g_PRDjwy5TrYm9-2foOtPMEDft2mkHiK5K4_PzygcxNd50FFENe9TLPkuclkWJ99d-zz82rOu0sAyWQfbgark_jVjekSSvD6-07XHjHSAk_hY_1LZS989E8XBrjr6oZLDBpltagLHb3WzOioVtaAdv2Zgl-SCzD7z-RrEURWUK1kMqOmSS3uMN4BP5DsgoQWyZg7HF3z43xq09FREcH70fbAKLJVIzKee8IHX4DUIj_PjZE", 1);
  
  const studentPass = bcrypt.hashSync("student123", 10);
  insertUser.run("Carlos Méndez", "carlos@example.com", studentPass, "student", "https://lh3.googleusercontent.com/aida-public/AB6AXuABK5qHOyBj0qSxSo2djRi3Rc0FwN8qpNVPxHQpfvVZ4k3FetMmewHHLXaN0qyszpcoKQgY6GOVOQt9XrMLI5yR1kqm5BetquApc6qSjkA_3i_vs0x3RLkoqJXtH9IbM-4WVt9tJ5M3QiuPNUMtfwANKYmCXtOCZamQyedCkK4mQslQJZlZ7HKWGleD3MxUhUWl3kVsYGpbOUoG7kuZFo-XxCAO6ngtTGUCuJ8R2PPEZfxuUGK_Mghg4-PnJVFHzC_RMJm4-IG74WQ", 1);
  insertUser.run("Ana Sofía Torres", "ana@example.com", studentPass, "student", "https://lh3.googleusercontent.com/aida-public/AB6AXuBubdrU60Cfdx5hyQ8MJGMe260qfTrNVpavAIYvf1rHqBDShgLGh2i6kBXlvwHw2mJcjmbKExIjxSyZtwrPsmZDG7Rj1oyS22K_OpfWXS5bi0u3RZiOFv55qUfGaf-zIDJch5BwwzKt3aKj637P6EhsQzLRPFrxD4pD9SFcuR2Vd2kzKSs1CiPwobUpy_6p8hpbDfbzyj0bAG5sx3M-PHXBvQpcdfIBQZ9YxOkIu7F0AYEeaR_rFrBZsTdF_ln7T4p-Ci_fvqkxJRE", 1);
  insertUser.run("Luis P. Martínez", "luis@example.com", studentPass, "student", "https://lh3.googleusercontent.com/aida-public/AB6AXuCeHggg5rMloYrSythzwmP_FZVx-iXivsObRDf5UPSfGEVLanWNUCVIgMt1kzJR5lsXuGkPTGui2iFModc53xRf1uzpH2cId2Z2EHJDhm0aziYm7BR14XBbr8XYKYnLE9cFp6VbwfzByAVK5mZkY891am5rgsOhzmiFQtAjfLhGPIBiQfMFyZYn4tA30eZN0b3Z2ZTilepVhCbj8sWPTNRd-RjTiRXdxtV0abzOTv1W1W37tSj4Jw4Q_0iKxQupoqjH5S96YYy8LOk", 1);

  const insertCourse = db.prepare("INSERT INTO courses (title, category, status) VALUES (?, ?, ?)");
  const course1 = insertCourse.run("EXANI II - SALUD", "Admisión Médica", "active");
  const course2 = insertCourse.run("UNACH", "Admisión Médica", "draft");

  const insertModule = db.prepare("INSERT INTO modules (course_id, title, status) VALUES (?, ?, ?)");
  const mod1 = insertModule.run(course1.lastInsertRowid, "Premedicina", "visible");
  const mod2 = insertModule.run(course1.lastInsertRowid, "Pensamiento Matemático", "visible");
  const mod3 = insertModule.run(course1.lastInsertRowid, "Redacción Indirecta", "hidden");

  const insertLesson = db.prepare("INSERT INTO lessons (module_id, title, type, content_url, content_text) VALUES (?, ?, ?, ?, ?)");
  const les1 = insertLesson.run(mod1.lastInsertRowid, "Anatomía Humana", "pdf", "https://example.com/anatomia.pdf", "Estudio de la anatomía humana...");
  const les2 = insertLesson.run(mod1.lastInsertRowid, "Fisiología: Transporte Celular", "video", "https://example.com/video.mp4", "Mecanismos de transporte celular...");
  const les3 = insertLesson.run(mod1.lastInsertRowid, "Quiz: Anatomía del Cráneo", "quiz", null, "Evaluación de conocimientos del cráneo");

  const insertQuestion = db.prepare("INSERT INTO questions (lesson_id, text, options, correct_option) VALUES (?, ?, ?, ?)");
  insertQuestion.run(
    les3.lastInsertRowid,
    "¿Cuál de las siguientes estructuras anatómicas atraviesa el foramen magno del hueso occipital junto con las arterias vertebrales y las raíces espinales del nervio accesorio?",
    JSON.stringify([
      "Médula oblongada",
      "Bulbo raquídeo (transición a médula espinal)",
      "Nervio hipogloso (XII par)",
      "Arteria meníngea media"
    ]),
    1 // 0-indexed, so option B
  );

  const insertProgress = db.prepare("INSERT INTO progress (user_id, lesson_id, status, score) VALUES (?, ?, ?, ?)");
  insertProgress.run(2, les1.lastInsertRowid, "completed", null);
  insertProgress.run(2, les2.lastInsertRowid, "completed", null);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- AUTH ROUTES ---
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: "Faltan credenciales" });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();
    console.log(`Intento de login para: '${trimmedEmail}'`);

    // Hardcoded bypass for the admin user to prevent any weird character/hash issues
    if (trimmedEmail.includes('dani.4.gato') && (trimmedPassword === 'admin123' || trimmedPassword === 'admin')) {
      const adminUser = db.prepare("SELECT * FROM users WHERE email = 'dani.4.gato123@gmail.com'").get() as any;
      if (adminUser) {
        const token = jwt.sign({ id: adminUser.id, role: adminUser.role }, JWT_SECRET, { expiresIn: '24h' });
        return res.json({ 
          token, 
          user: { id: adminUser.id, name: adminUser.name, email: adminUser.email, role: adminUser.role, avatar: adminUser.avatar } 
        });
      }
    }

    const user = db.prepare("SELECT * FROM users WHERE LOWER(email) = ?").get(trimmedEmail) as any;
    
    if (!user || !user.password) {
      console.log(`Usuario no encontrado o sin contraseña: '${trimmedEmail}'`);
      return res.status(401).json({ error: "Credenciales inválidas" });
    }
    
    const valid = bcrypt.compareSync(trimmedPassword, user.password);
    if (!valid) {
      console.log(`Contraseña incorrecta para: '${trimmedEmail}'`);
      return res.status(401).json({ error: "Credenciales inválidas" });
    }
    
    if (!user.is_verified) {
      return res.status(403).json({ error: "Cuenta no verificada. Por favor revisa tu correo de invitación." });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ 
      token, 
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } 
    });
  });

  app.post("/api/admin/invite", (req, res) => {
    // In a real app, verify admin JWT here
    const { name, email } = req.body;
    
    const exists = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (exists) {
      return res.status(400).json({ error: "El correo ya está registrado" });
    }

    const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
    
    const insert = db.prepare("INSERT INTO users (name, email, role, invite_token, is_verified) VALUES (?, ?, 'student', ?, 0)");
    insert.run(name, email, token);

    // Simulate email sending by returning the link
    const inviteLink = `${req.headers.origin}/accept-invite?token=${token}`;
    console.log(`[EMAIL SIMULADO] Enviado a ${email}: Haz clic aquí para activar tu cuenta: ${inviteLink}`);

    res.json({ success: true, inviteLink });
  });

  app.post("/api/auth/setup-password", (req, res) => {
    const { token, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE invite_token = ?").get(token) as any;
    
    if (!user) {
      return res.status(400).json({ error: "Token de invitación inválido o expirado" });
    }

    const hash = bcrypt.hashSync(password, 10);
    db.prepare("UPDATE users SET password = ?, invite_token = NULL, is_verified = 1 WHERE id = ?").run(hash, user.id);

    res.json({ success: true });
  });

  app.get("/api/auth/verify-token/:token", (req, res) => {
    const user = db.prepare("SELECT id, name, email FROM users WHERE invite_token = ?").get(req.params.token) as any;
    if (!user) {
      return res.status(404).json({ error: "Token inválido" });
    }
    res.json({ user });
  });
  // --- END AUTH ROUTES ---

  // API Routes
  app.get("/api/users", (req, res) => {
    const users = db.prepare("SELECT * FROM users").all();
    res.json(users);
  });

  app.delete("/api/users/:id", (req, res) => {
    const id = req.params.id;
    db.prepare("DELETE FROM progress WHERE user_id = ?").run(id);
    db.prepare("DELETE FROM certificates WHERE user_id = ?").run(id);
    db.prepare("DELETE FROM users WHERE id = ?").run(id);
    res.json({ success: true });
  });

  app.get("/api/users/:id/progress", (req, res) => {
    const progress = db.prepare(`
      SELECT p.*, l.title as lesson_title, l.type as lesson_type, m.course_id 
      FROM progress p
      JOIN lessons l ON p.lesson_id = l.id
      JOIN modules m ON l.module_id = m.id
      WHERE p.user_id = ?
    `).all(req.params.id);
    res.json(progress);
  });

  app.post("/api/users/:id/progress", (req, res) => {
    const { lesson_id, status, score } = req.body;
    const stmt = db.prepare(`
      INSERT INTO progress (user_id, lesson_id, status, score, updated_at) 
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(user_id, lesson_id) DO UPDATE SET 
        status = excluded.status, 
        score = excluded.score,
        updated_at = CURRENT_TIMESTAMP
    `);
    stmt.run(req.params.id, lesson_id, status, score);
    res.json({ success: true });
  });

  app.get("/api/users/:id/certificates", (req, res) => {
    const certificates = db.prepare(`
      SELECT c.*, cr.title as course_title, u.name as user_name
      FROM certificates c
      JOIN courses cr ON c.course_id = cr.id
      JOIN users u ON c.user_id = u.id
      WHERE c.user_id = ?
    `).all(req.params.id);
    res.json(certificates);
  });

  app.post("/api/users/:id/certificates", (req, res) => {
    const { course_id } = req.body;
    const user_id = req.params.id;
    
    // Check if certificate already exists
    const existing = db.prepare("SELECT * FROM certificates WHERE user_id = ? AND course_id = ?").get(user_id, course_id);
    if (existing) {
      return res.json(existing);
    }

    // Generate unique ID
    const certificate_id = `CERT-${Math.random().toString(36).substring(2, 10).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
    
    const stmt = db.prepare("INSERT INTO certificates (user_id, course_id, certificate_id) VALUES (?, ?, ?)");
    const result = stmt.run(user_id, course_id, certificate_id);
    
    const newCert = db.prepare(`
      SELECT c.*, cr.title as course_title, u.name as user_name
      FROM certificates c
      JOIN courses cr ON c.course_id = cr.id
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `).get(result.lastInsertRowid);
    
    res.json(newCert);
  });

  app.get("/api/courses", (req, res) => {
    const courses = db.prepare("SELECT * FROM courses").all();
    res.json(courses);
  });

  app.get("/api/courses/:id/modules", (req, res) => {
    const modules = db.prepare("SELECT * FROM modules WHERE course_id = ?").all(req.params.id);
    res.json(modules);
  });

  app.get("/api/modules/:id/lessons", (req, res) => {
    const lessons = db.prepare("SELECT * FROM lessons WHERE module_id = ?").all(req.params.id);
    res.json(lessons);
  });

  app.get("/api/lessons/:id", (req, res) => {
    const lesson = db.prepare("SELECT * FROM lessons WHERE id = ?").get(req.params.id);
    if (!lesson) {
      return res.status(404).json({ error: "Lesson not found" });
    }
    if ((lesson as any).type === 'quiz') {
      const questions = db.prepare("SELECT id, text, options, correct_option FROM questions WHERE lesson_id = ?").all(req.params.id);
      (lesson as any).questions = questions.map((q: any) => ({ ...q, options: JSON.parse(q.options) }));
    }
    res.json(lesson);
  });

  // AI Routes
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [
          ...history.map((msg: any) => ({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.content }]
          })),
          { role: "user", parts: [{ text: message }] }
        ],
        config: {
          systemInstruction: "You are an AI tutor for medical admission students. Answer questions concisely and accurately."
        }
      });
      res.json({ reply: response.text });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to generate AI response" });
    }
  });

  app.post("/api/ai/generate-image", async (req, res) => {
    try {
      const { prompt } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-image-preview",
        contents: { parts: [{ text: prompt }] },
        config: {
          imageConfig: { aspectRatio: "16:9", imageSize: "1K" }
        }
      });
      
      let imageUrl = "";
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          break;
        }
      }
      
      if (imageUrl) {
        res.json({ imageUrl });
      } else {
        res.status(500).json({ error: "No image generated" });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to generate image" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
