import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';

export default function Tasks() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("Pending");
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    if (!token || !userId) {
      navigate("/auth/login"); // Redirect if not logged in
      return;
    }

    fetch(`http://localhost:5000/tasks?userId=${userId}`)
      .then((res) => res.json())
      .then((data) => setTasks(data))
      .catch((error) => console.error("Error fetching tasks:", error));
  }, [navigate]);

  const addTask = async (e) => {
    e.preventDefault();
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) return;

      if (isEditing) {
        const res = await fetch(`http://localhost:5000/tasks/update/${currentId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, status, userId }),
        });

        if (!res.ok) throw new Error("Failed to update task");
        const updated = await res.json();
        setTasks(tasks.map((t) => (t._id === currentId ? updated : t)));
        setIsEditing(false);
        setCurrentId(null);
      } else {
        const res = await fetch("http://localhost:5000/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, status, userId }),
        });

        if (!res.ok) throw new Error("Failed to create task");
        const newTask = await res.json();
        setTasks([...tasks, newTask]);
      }
      setTitle("");
      setStatus("Pending");
    } catch (error) {
      console.error(error);
      alert("An error occurred while saving the task");
    }
  };

  const toggleTask = async (id) => {
    const userId = localStorage.getItem("userId");
    const res = await fetch(`http://localhost:5000/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    const updated = await res.json();
    setTasks(tasks.map((task) => (task._id === id ? updated : task)));
  };

  const deleteTask = async (id) => {
    try {
      const userId = localStorage.getItem("userId");
      const res = await fetch(`http://localhost:5000/tasks/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      if (!res.ok) throw new Error("Failed to delete task");
      setTasks(tasks.filter((task) => task._id !== id));
    } catch (error) {
      console.error(error);
      alert("An error occurred while deleting the task");
    }
  };

  const editTask = (task) => {
    setIsEditing(true);
    setCurrentId(task._id);
    setTitle(task.title);
    setStatus(task.status);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    toast.info("Logged out successfully");
    navigate("/auth/login"); // Redirect to login after logout
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Task Manager</h2>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 cursor-pointer"
        >
          Logout
        </button>
      </div>

      <form onSubmit={addTask} className="flex gap-2 mb-4">
        <input
          type="text"
          className="border p-2 rounded flex-grow"
          placeholder="Task Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select
          className="border p-2 rounded"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
        </select>
        <button type="submit" className="bg-blue-500 text-white px-4 rounded cursor-pointer">
          {isEditing ? "Update" : "Add"}
        </button>
      </form>

      <ul className="space-y-2">
        {tasks.map((task) => (
          <li key={task._id} className="flex justify-between items-center p-2 border rounded">
            <span
              onClick={() => toggleTask(task._id)}
              className={`cursor-pointer ${task.status === "Completed" ? "line-through text-gray-500" : ""}`}
            >
              {task.title} ({task.status})
            </span>
            <div className="flex gap-2">
              <button onClick={() => editTask(task)} className="bg-yellow-500 text-white px-2 py-1 rounded">
                Edit
              </button>
              <button onClick={() => deleteTask(task._id)} className="bg-red-500 text-white px-2 py-1 rounded">
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
