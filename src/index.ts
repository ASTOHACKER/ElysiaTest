import { Elysia, t } from "elysia";
import { swagger } from "@elysiajs/swagger";
import { html } from "@elysiajs/html";
import { Database } from "bun:sqlite";

// Initialize SQLite database
const db = new Database("db.sqlite");

// Create tables if they do not exist
db.run(`
  CREATE TABLE IF NOT EXISTS todos (
    id TEXT PRIMARY KEY,
    text TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0
  )
`);

db.run(`
  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    message TEXT NOT NULL,
    timestamp TEXT NOT NULL
  )
`);

// Seed initial data if tables are empty
const countTodos = db.query("SELECT COUNT(*) as count FROM todos").get() as { count: number };
if (countTodos.count === 0) {
  db.run("INSERT INTO todos (id, text, completed) VALUES ('1', 'Try ElysiaJS with Bun 🚀', 1)");
  db.run("INSERT INTO todos (id, text, completed) VALUES ('2', 'Build a premium glassmorphic dashboard 🎨', 0)");
  db.run("INSERT INTO todos (id, text, completed) VALUES ('3', 'Explore Elysia''s type-safety & speed 🦊', 0)");
}

const countMsgs = db.query("SELECT COUNT(*) as count FROM messages").get() as { count: number };
if (countMsgs.count === 0) {
  db.run("INSERT INTO messages (id, username, message, timestamp) VALUES ('1', 'ElysiaBot 🦊', 'Welcome to Elysia! Powered by persistent SQLite.', ?)", [new Date().toLocaleTimeString()]);
}

// Read HTML templates
const dashboardHtml = await Bun.file("./src/dashboard.html").text();
const guideHtml = await Bun.file("./src/guide.html").text();

export const app = new Elysia()
  .use(html())
  .use(swagger({
    documentation: {
      info: {
        title: "ElysiaJS + Bun Developer APIs",
        version: "1.0.0",
        description: "High-performance endpoints demonstrating ElysiaJS speed, validation, and ease of use."
      },
      tags: [
        { name: "UI", description: "Frontend Developer Dashboard" },
        { name: "System", description: "Diagnostics and telemetry" },
        { name: "Todos", description: "Task management endpoints" },
        { name: "Chat", description: "Real-time mock message board" }
      ]
    }
  }))
  // Serve the dashboard
  .get("/", () => dashboardHtml, {
    detail: {
      tags: ["UI"],
      summary: "Render developer portal home page"
    }
  })
  // Serve the guide & benefits page
  .get("/guide", () => guideHtml, {
    detail: {
      tags: ["UI"],
      summary: "Render Elysia guide and benefits page"
    }
  })
  // Diagnostic status endpoint
  .get("/api/status", () => {
    return {
      status: "online",
      uptime: process.uptime(),
      runtime: `Bun v${Bun.version}`,
      platform: process.platform,
      arch: process.arch,
      memory: process.memoryUsage(),
      sqlite: "Active (db.sqlite)",
      timestamp: new Date().toISOString()
    };
  }, {
    detail: {
      tags: ["System"],
      summary: "Get server metrics and health telemetry"
    }
  })
  // Get all todos from SQLite
  .get("/api/todos", () => {
    const rows = db.query("SELECT * FROM todos").all() as any[];
    return rows.map(r => ({
      id: r.id,
      text: r.text,
      completed: r.completed === 1
    }));
  }, {
    detail: {
      tags: ["Todos"],
      summary: "Retrieve all todo items"
    }
  })
  // Create a todo inside SQLite with schema validation
  .post("/api/todos", ({ body }) => {
    const id = crypto.randomUUID();
    db.run("INSERT INTO todos (id, text, completed) VALUES (?, ?, 0)", [id, body.text]);
    return {
      id,
      text: body.text,
      completed: false
    };
  }, {
    body: t.Object({
      text: t.String({ minLength: 1 })
    }),
    detail: {
      tags: ["Todos"],
      summary: "Create a new todo item",
      description: "Expects a JSON body with a string field 'text'."
    }
  })
  // Toggle a todo state in SQLite
  .post("/api/todos/:id/toggle", ({ params, error }) => {
    const todo = db.query("SELECT * FROM todos WHERE id = ?").get(params.id) as any;
    if (!todo) {
      return error(404, { success: false, error: "Todo not found" });
    }
    const nextCompleted = todo.completed === 1 ? 0 : 1;
    db.run("UPDATE todos SET completed = ? WHERE id = ?", [nextCompleted, params.id]);
    return {
      id: todo.id,
      text: todo.text,
      completed: nextCompleted === 1
    };
  }, {
    params: t.Object({
      id: t.String()
    }),
    detail: {
      tags: ["Todos"],
      summary: "Toggle the completed state of a todo item"
    }
  })
  // Delete a todo from SQLite
  .delete("/api/todos/:id", ({ params, error }) => {
    const todo = db.query("SELECT * FROM todos WHERE id = ?").get(params.id);
    if (!todo) {
      return error(404, { success: false, error: "Todo not found" });
    }
    db.run("DELETE FROM todos WHERE id = ?", [params.id]);
    return { success: true };
  }, {
    params: t.Object({
      id: t.String()
    }),
    detail: {
      tags: ["Todos"],
      summary: "Remove a todo item"
    }
  })
  // Get all chat messages from SQLite
  .get("/api/chat", () => {
    return db.query("SELECT * FROM messages ORDER BY ROWID ASC").all();
  }, {
    detail: {
      tags: ["Chat"],
      summary: "Retrieve recent chat board messages"
    }
  })
  // Post a message to chat board in SQLite
  .post("/api/chat", ({ body }) => {
    const id = crypto.randomUUID();
    const timestamp = new Date().toLocaleTimeString();
    db.run("INSERT INTO messages (id, username, message, timestamp) VALUES (?, ?, ?, ?)", [
      id,
      body.username,
      body.message,
      timestamp
    ]);
    
    // Keep database clean (keep last 30 messages)
    const countRes = db.query("SELECT COUNT(*) as count FROM messages").get() as { count: number };
    if (countRes.count > 30) {
      db.run("DELETE FROM messages WHERE id IN (SELECT id FROM messages ORDER BY ROWID ASC LIMIT ?)", [countRes.count - 30]);
    }
    return {
      id,
      username: body.username,
      message: body.message,
      timestamp
    };
  }, {
    body: t.Object({
      username: t.String({ minLength: 1 }),
      message: t.String({ minLength: 1 })
    }),
    detail: {
      tags: ["Chat"],
      summary: "Post a message to the public board"
    }
  })
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);

// Export App type for client & testing usage
export type App = typeof app;
