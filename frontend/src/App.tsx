import { useEffect, useRef, useState } from "react";

interface Item {
  id: number;
  name: string;
  created_at: string;
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: "600px",
    margin: "40px auto",
    padding: "0 20px",
    fontFamily: "system-ui, sans-serif",
    color: "#1a1a1a",
  },
  heading: { marginBottom: "24px" },
  form: { display: "flex", gap: "8px", marginBottom: "20px" },
  input: {
    flex: 1,
    padding: "8px 12px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    fontSize: "14px",
  },
  addBtn: {
    padding: "8px 18px",
    borderRadius: "6px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    fontSize: "14px",
  },
  error: { color: "#dc2626", marginBottom: "12px" },
  list: { listStyle: "none", padding: 0, margin: 0 },
  listItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 0",
    borderBottom: "1px solid #e5e7eb",
  },
  itemName: { fontSize: "14px" },
  deleteBtn: {
    padding: "4px 12px",
    borderRadius: "6px",
    background: "#dc2626",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    fontSize: "13px",
  },
  empty: { color: "#6b7280", fontSize: "14px", marginTop: "12px" },
};

export default function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [newItem, setNewItem] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function fetchItems() {
    setLoading(true);
    try {
      const res = await fetch("/api/items");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setItems((await res.json()) as Item[]);
      setError(null);
    } catch {
      setError("Failed to load items. Is the API running?");
    } finally {
      setLoading(false);
    }
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    const name = newItem.trim();
    if (!name) return;
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setNewItem("");
      inputRef.current?.focus();
      await fetchItems();
    } catch {
      setError("Failed to add item.");
    }
  }

  async function deleteItem(id: number) {
    try {
      const res = await fetch(`/api/items/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await fetchItems();
    } catch {
      setError("Failed to delete item.");
    }
  }

  useEffect(() => {
    void fetchItems();
  }, []);

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>My App</h1>

      <form onSubmit={(e) => void addItem(e)} style={styles.form}>
        <input
          ref={inputRef}
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder="New item name…"
          style={styles.input}
        />
        <button type="submit" style={styles.addBtn}>
          Add
        </button>
      </form>

      {error && <p style={styles.error}>{error}</p>}

      {loading ? (
        <p>Loading…</p>
      ) : (
        <ul style={styles.list}>
          {items.map((item) => (
            <li key={item.id} style={styles.listItem}>
              <span style={styles.itemName}>{item.name}</span>
              <button
                style={styles.deleteBtn}
                onClick={() => void deleteItem(item.id)}
              >
                Delete
              </button>
            </li>
          ))}
          {items.length === 0 && <li style={styles.empty}>No items yet.</li>}
        </ul>
      )}
    </div>
  );
}
