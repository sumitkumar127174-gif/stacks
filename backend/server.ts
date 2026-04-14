import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 6000;

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "*",
  },
});

app.use(cors());
app.use(express.json());

interface Item {
  id: number;
  name: string;
}

let items: Item[] = [];
let id = 1;

// GET
app.get("/items", (req, res) => {
  res.json(items);
});

// POST
app.post("/items", (req, res) => {
  const newItem = { id: id++, name: req.body.name };
  items.push(newItem);
  io.emit("update", items);
  res.json(newItem);
});

// PUT
app.put("/items/:id", (req, res) => {
  const item = items.find(i => i.id == Number(req.params.id));
  if (!item) return res.status(404).json({ message: "Not found" });

  item.name = req.body.name;
  io.emit("update", items);
  res.json(item);
});

// DELETE
app.delete("/items/:id", (req, res) => {
  items = items.filter(i => i.id != Number(req.params.id));
  io.emit("update", items);
  res.json({ message: "Deleted" });
});

// SOCKET
io.on("connection", (socket) => {
  socket.emit("update", items);
});

// START
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});