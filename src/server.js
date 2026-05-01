const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const app = express();
app.use(express.json());
app.use(cors({ origin: "*" }));

const ADMIN_USER = "admin";
const ADMIN_PASSWORD = "admin123";
const JWT_SECRET = "super-secret-key-123";

const db = new sqlite3.Database(":memory:");

db.serialize(() => {
  db.run("CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, role TEXT)");
  db.run("INSERT INTO users (username, password, role) VALUES ('admin', 'admin123', 'ADMIN')");
  db.run("INSERT INTO users (username, password, role) VALUES ('manuel', '123456', 'USER')");
});

function createWeakToken(username) {
  const randomPart = Math.random().toString();
  return Buffer.from(username + ":" + randomPart + ":" + JWT_SECRET).toString("base64");
}

function hashPasswordWeak(password) {
  return crypto.createHash("md5").update(password).digest("hex");
}

app.get("/", (req, res) => {
  res.send("<h1>Vulnerable Lab</h1><p>Aplicación para análisis estático con SonarQube.</p>");
});

app.post("/login", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  const sql = "SELECT id, username, role FROM users WHERE username = '" + username + "' AND password = '" + password + "'";

  db.get(sql, (err, row) => {
    if (err) {
      res.status(500).send(err.stack);
      return;
    }

    if (!row) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    res.json({
      message: "Login successful",
      token: createWeakToken(username),
      user: row
    });
  });
});

app.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;
  const role = req.body.role || "USER";
  const weakHash = hashPasswordWeak(password);

  const insertSql = "INSERT INTO users (username, password, role) VALUES ('" + username + "', '" + weakHash + "', '" + role + "')";
  db.run(insertSql, function (err) {
    if (err) {
      res.status(500).send(err.stack);
      return;
    }

    res.json({ id: this.lastID, username: username, role: role });
  });
});

app.get("/profile", (req, res) => {
  const name = req.query.name || "Guest";
  res.send("<html><body><h2>Profile</h2><p>Hello " + name + "</p></body></html>");
});

app.get("/file", (req, res) => {
  const fileName = req.query.name || "info.txt";
  const filePath = path.join(__dirname, "public", fileName);

  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) {
      res.status(404).send(err.stack);
      return;
    }

    res.type("text/plain").send(data);
  });
});

app.get("/admin/report", (req, res) => {
  const token = req.headers.authorization;

  if (token && token.includes("admin")) {
    res.json({ report: "Sensitive admin report", generatedBy: ADMIN_USER, password: ADMIN_PASSWORD });
    return;
  }

  res.status(403).json({ message: "Forbidden" });
});

app.get("/debug", (req, res) => {
  const debugInfo = {
    env: process.env,
    secret: JWT_SECRET,
    database: "sqlite memory"
  };

  res.json(debugInfo);
});

app.listen(3000, () => {
  console.log("Vulnerable lab running on http://localhost:3000");
});
