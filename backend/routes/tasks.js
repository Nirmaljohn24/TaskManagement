import express from "express";
import Task from "../models/Tasks.js";

const router = express.Router();

// Get all tasks for a specific user
router.get("/", async (req, res) => {
  const userId = req.query.userId;
  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }
  try {
    const tasks = await Task.find({ userId });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

// Add new task
router.post("/", async (req, res) => {
  const { title, status, userId } = req.body;

  if (!title || !userId) {
    return res.status(400).json({ error: "Title and userId are required" });
  }

  try {
    const task = new Task({ 
      title, 
      status: status || "Pending",
      userId 
    });
    const savedTask = await task.save();
    res.status(201).json(savedTask);
  } catch (err) {
    console.error("Error saving task:", err);
    res.status(500).json({ error: "Failed to save task" });
  }
});

// Toggle task status
router.put("/:id", async (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  try {
    const task = await Task.findOne({ _id: req.params.id, userId });
    if (!task) return res.status(404).json({ error: "Task not found" });

    task.status = task.status === "Pending" ? "Completed" : "Pending";
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: "Failed to toggle task status" });
  }
});

// Update task title or status
router.put("/update/:id", async (req, res) => {
  const { title, status, userId } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  try {
    const updatedTask = await Task.findOneAndUpdate(
      { _id: req.params.id, userId },
      { title, status },
      { new: true } // return updated document
    );
    if (!updatedTask) return res.status(404).json({ error: "Task not found" });
    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ error: "Failed to update task" });
  }
});

// Delete task
router.delete("/:id", async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId });
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete task" });
  }
});

export default router;
