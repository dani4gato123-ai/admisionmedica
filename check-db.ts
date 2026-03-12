import Database from "better-sqlite3";
const db = new Database("database.sqlite");
console.log(db.prepare("SELECT id, email, role, is_verified FROM users").all());
