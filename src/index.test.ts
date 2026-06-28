import { describe, expect, it } from "bun:test";
import { app } from "./index";

describe("🦊 Elysia Server Integration Tests", () => {
  
  // 1. Test HTML Dashboard
  it("GET / should return the HTML developer portal", async () => {
    const response = await app.handle(new Request("http://localhost/"));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
    
    const htmlText = await response.text();
    expect(htmlText).toContain("ElysiaJS + Bun");
    expect(htmlText).toContain("Developer Portal");
  });

  // 2. Test Thai Guide HTML Page
  it("GET /guide should return the Thai guide page", async () => {
    const response = await app.handle(new Request("http://localhost/guide"));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
    
    const htmlText = await response.text();
    expect(htmlText).toContain("คู่มือการใช้งานและประโยชน์ของ ElysiaJS");
    expect(htmlText).toContain("ประโยชน์ของ ElysiaJS (Why ElysiaJS?)");
  });

  // 3. Test Diagnostic Telemetry
  it("GET /api/status should return system health diagnostics", async () => {
    const response = await app.handle(new Request("http://localhost/api/status"));
    expect(response.status).toBe(200);
    
    const data = await response.json() as any;
    expect(data.status).toBe("online");
    expect(data.sqlite).toBe("Active (db.sqlite)");
    expect(data).toHaveProperty("uptime");
    expect(data.runtime).toContain("Bun");
  });

  // 4. Test Fetching Todos
  it("GET /api/todos should return list of todos", async () => {
    const response = await app.handle(new Request("http://localhost/api/todos"));
    expect(response.status).toBe(200);
    
    const todos = await response.json() as any[];
    expect(Array.isArray(todos)).toBe(true);
    expect(todos.length).toBeGreaterThan(0);
    
    const firstTodo = todos[0];
    expect(firstTodo).toHaveProperty("id");
    expect(firstTodo).toHaveProperty("text");
    expect(firstTodo).toHaveProperty("completed");
  });

  // 5. Test Creating a Todo (Validation Success)
  it("POST /api/todos with valid text should succeed", async () => {
    const text = "Run integration tests in Bun 🧪";
    const response = await app.handle(
      new Request("http://localhost/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      })
    );
    expect(response.status).toBe(200);
    
    const result = await response.json() as any;
    expect(result.text).toBe(text);
    expect(result.completed).toBe(false);
    expect(result).toHaveProperty("id");
  });

  // 6. Test Input Validation Failures (Validation Rejection)
  it("POST /api/todos with empty text should fail schema validation", async () => {
    const response = await app.handle(
      new Request("http://localhost/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: "" }) // Elysia requires minLength: 1
      })
    );
    
    // Elysia automatically returns 422 Unprocessable Entity on validation error
    expect(response.status).toBe(422);
    
    const errText = await response.text();
    expect(errText).toContain("validation");
  });
});
