import { edenTreaty } from "@elysiajs/eden";
import type { App } from "./index"; // Import the type definition of our server!

console.log("=========================================");
console.log("🦊 Elysia + Bun Eden Client Demonstration");
console.log("=========================================\n");

// Initialize the Eden client, passing the App type as a generic parameter.
// This establishes the contract and provides full autocompletion for routes and types!
const client = edenTreaty<App>("http://localhost:3000");

// 1. Fetch todos with complete type safety
console.log("📡 1. Fetching todos via client.api.todos.get()...");
const { data: todos, error: todosError } = await client.api.todos.get();

if (todosError) {
  console.error("❌ Failed to fetch todos:", todosError);
} else if (todos) {
  console.log("✅ Successfully retrieved todos from SQLite database:");
  todos.forEach((todo) => {
    console.log(`   [${todo.completed ? "x" : " "}] ${todo.text} (ID: ${todo.id})`);
  });
}

// 2. Add a new todo (Elysia validates inputs dynamically)
console.log("\n📡 2. Adding a new todo item...");
const { data: newTodo, error: createError } = await client.api.todos.post({
  text: "Learn Elysia Eden Treaty type sharing 🌟"
});

if (createError) {
  console.error("❌ Failed to create todo:", createError);
} else if (newTodo) {
  console.log(`✅ Success! Created new Todo:`, newTodo);
}

// 3. Demonstrate runtime schema validation failure
console.log("\n📡 3. Attempting to add an invalid todo (empty text)...");
const { data: invalidData, error: invalidError } = await client.api.todos.post({
  text: "" // Elysia requires minLength: 1
});

if (invalidError) {
  console.log(`✅ Elysia successfully intercepted the invalid request!`);
  console.log(`   Response Status: ${invalidError.status} (${invalidError.status === 422 ? 'Unprocessable Entity / Validation Error' : 'Error'})`);
  console.log(`   Validation detail:`, JSON.stringify(invalidError.value));
} else {
  console.log("❌ Unexpectedly created todo with empty text:", invalidData);
}

// 4. Retrieve recent messages from Chat Board
console.log("\n📡 4. Fetching chat board messages...");
const { data: messages } = await client.api.chat.get();
if (messages) {
  console.log("✅ Recent messages from SQLite database:");
  messages.forEach((msg: any) => {
    console.log(`   [${msg.timestamp}] ${msg.username}: ${msg.message}`);
  });
}

console.log("\n=========================================");
console.log("🎉 Eden demonstration complete.");
console.log("=========================================");
