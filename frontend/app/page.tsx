"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:6000";

const socket = io(API_URL);

interface Item {
  id: number;
  name: string;
}

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [input, setInput] = useState("");

  // Fetch + realtime
  useEffect(() => {
    fetch(`${API_URL}/items`)
      .then(res => res.json())
      .then(data => setItems(data))
      .catch(err => console.log("Fetch error:", err));

    socket.on("update", (data: Item[]) => {
      setItems(data);
    });

    return () => {
      socket.off("update");
    };
  }, []);

  // ADD
  const addItem = async () => {
    if (!input) return;

    await fetch(`${API_URL}/items`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: input }),
    });

    setInput("");
  };

  // DELETE
  const deleteItem = async (id: number) => {
    await fetch(`${API_URL}/items/${id}`, {
      method: "DELETE",
    });
  };

  // UPDATE
  const updateItem = async (id: number) => {
    const newName = prompt("Enter new name");
    if (!newName) return;

    await fetch(`${API_URL}/items/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: newName }),
    });
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>🚀 FullStack CRUD App</h1>

      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Enter item"
      />
      <button onClick={addItem}>Add</button>

      <ul>
        {items.map((item) => (
          <li key={item.id}>
            {item.name}
            <button onClick={() => updateItem(item.id)}>Edit</button>
            <button onClick={() => deleteItem(item.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}