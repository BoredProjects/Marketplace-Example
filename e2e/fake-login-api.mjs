// Stands in for the Express login API: one account, same replies.
import http from "node:http";

http
  .createServer(async (req, res) => {
    const reply = (status, body) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(body));
    };
    if (req.method !== "POST" || req.url !== "/api/attemptLogin") return reply(200, { ok: true });

    let text = "";
    for await (const chunk of req) text += chunk;
    const { username, password } = JSON.parse(text);
    if (username === "User" && password === "User") {
      reply(200, { message: "Login successful.", user: { id: 1, username } });
    } else {
      reply(401, { error: "Invalid username or password." });
    }
  })
  .listen(Number(process.env.PORT));
