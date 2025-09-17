import { useState, useEffect } from "react";
import {
  Plus,
  Check,
  X,
  Edit2,
  Trash2,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import axios from "axios";

interface Todo {
  _id: string;
  task: string;
  isCompleted: boolean;
  createdAt: Date;
}

const API_BASE_URL = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

const TodoApp = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTask, setNewTask] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTodos = async () => {
    try {
      const response = await api.get("/todos");
      setTodos(response.data);
      setError("");
    } catch (err) {
      setError(
        "Unable to connect to server. Please check if your backend is running."
      );
      console.error("Error fetching todos:", err);
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async () => {
    if (!newTask.trim()) return;

    try {
      const response = await api.post<Todo>("/todos", { task: newTask.trim() });
      setTodos([response.data, ...todos]);
      setNewTask("");
      setError("");
    } catch (err) {
      setError("Failed to add todo");
      console.error("Error adding todo:", err);
    }
  };

  const toggleTodo = async (id: string, currentStatus: boolean) => {
    try {
      await api.put(`/todos/${id}`, { isCompleted: !currentStatus });
      setTodos(
        todos.map((todo) =>
          todo._id === id ? { ...todo, isCompleted: !currentStatus } : todo
        )
      );
    } catch (err) {
      setError("Failed to update todo");
      console.error("Error updating todo:", err);
    }
  };

  const deleteTodo = async (id: string) => {
    try {
      await api.delete(`/todos/${id}`);
      setTodos(todos.filter((todo) => todo._id !== id));
    } catch (err) {
      setError("Failed to delete todo");
      console.error("Error deleting todo:", err);
    }
  };

  const startEdit = (id: string, task: string) => {
    setEditingId(id);
    setEditingText(task);
  };

  const saveEdit = async (id: string) => {
    if (!editingText.trim()) return;

    try {
      await api.put(`/todos/${id}`, { task: editingText.trim() });
      setTodos(
        todos.map((todo) =>
          todo._id === id ? { ...todo, task: editingText.trim() } : todo
        )
      );
      setEditingId(null);
      setEditingText("");
    } catch (err) {
      setError("Failed to update todo");
      console.error("Error updating todo:", err);
    }
  };

  // Cancel edit
  const cancelEdit = () => {
    setEditingId(null);
    setEditingText("");
  };

  // Filter todos
  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.isCompleted;
    if (filter === "completed") return todo.isCompleted;
    return true;
  });

  // Stats
  const completedCount = todos.filter((todo) => todo.isCompleted).length;
  const totalCount = todos.length;

  useEffect(() => {
    fetchTodos();
  }, []);

  const formatDate = (dateString: Date) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl mb-4 shadow-lg">
            <CheckCircle2 className="w-8 h-8 text-white" />
          </div>

          <h1 className="text-5xl font-bold  mb-4 tracking-tight">tickr</h1>

          <p className="text-lg">Modern task management made simple</p>

          <div className="flex justify-center gap-8 mt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {totalCount}
              </div>
              <div className="text-gray-500 text-sm">Total</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {completedCount}
              </div>
              <div className="text-gray-500 text-sm">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {totalCount - completedCount}
              </div>
              <div className="text-gray-500 text-sm">Remaining</div>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-300 text-center">
            {error}
          </div>
        )}

        <div className="mb-8">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="What needs to be done?"
                className="w-full px-6 py-4 rounded-2xl placeholder-gray-400 ring-2 ring-purple-100 focus:outline-none focus:ring-purple-500 focus:border-transparent backdrop-blur-sm transition-all duration-200"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTodo();
                  }
                }}
              />
            </div>
            <button
              onClick={addTodo}
              className="cursor-pointer px-8 py-4 bg-purple-500 hover:bg-purple-600 text-white rounded-2xl font-medium transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              Add
            </button>
          </div>
        </div>

        <div className="flex justify-center mb-8">
          <div className="backdrop-blur-sm rounded-2xl p-1 border border-gray-200">
            {["all", "active", "completed"].map((filterType) => (
              <button
                key={filterType}
                onClick={() => setFilter(filterType)}
                className={`px-6 py-2 rounded-xl font-medium capitalize transition-all duration-200 ${
                  filter === filterType
                    ? "bg-purple-500 text-white shadow-lg"
                    : "text-gray-950"
                }`}
              >
                {filterType}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-xl font-medium text-gray-300 mb-2">
                {filter === "completed"
                  ? "No completed tasks yet"
                  : filter === "active"
                  ? "No active tasks"
                  : "No tasks yet"}
              </h3>
              <p className="text-gray-500">
                {filter === "all" &&
                  "Add your first task above to get started!"}
              </p>
            </div>
          ) : (
            filteredTodos.map((todo) => (
              <div
                key={todo._id}
                className={`p-6 rounded-2xl transition-all duration-200 shadow ${
                  todo.isCompleted ? "opacity-75" : ""
                }`}
              >
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => toggleTodo(todo._id, todo.isCompleted)}
                    className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                      todo.isCompleted
                        ? "bg-green-500 border-green-500"
                        : "border-gray-400 hover:border-purple-400"
                    }`}
                  >
                    {todo.isCompleted && <Check className="w-4 h-4 " />}
                  </button>

                  <div className="flex-1 min-w-0">
                    {editingId === todo._id ? (
                      <input
                        type="text"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="w-full px-3 py-1 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit(todo._id);
                          if (e.key === "Escape") cancelEdit();
                        }}
                        autoFocus
                      />
                    ) : (
                      <div>
                        <p
                          className={`font-medium ${
                            todo.isCompleted ? "line-through text-gray-400" : ""
                          }`}
                        >
                          {todo.task}
                        </p>
                        <div className="flex items-center gap-2 mt-1 text-sm text-gray-400">
                          <Calendar className="w-4 h-4" />
                          {formatDate(todo.createdAt)}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 transition-opacity duration-200">
                    {editingId === todo._id ? (
                      <>
                        <button
                          onClick={() => saveEdit(todo._id)}
                          className="p-2 text-green-400 hover:bg-green-500/20 rounded-lg transition-colors duration-200"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="p-2 text-gray-400 hover:bg-gray-500/20 rounded-lg transition-colors duration-200"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEdit(todo._id, todo.task)}
                          className="p-2 text-blue-400 hover:bg-blue-500/20 rounded-lg transition-colors duration-200"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteTodo(todo._id)}
                          className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors duration-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TodoApp;
