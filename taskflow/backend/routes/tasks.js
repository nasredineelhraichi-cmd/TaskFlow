const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Task = require("../models/Task");
const Project = require("../models/Project");
const Activity = require("../models/Activity");
const Notification = require("../models/Notification");

// GET /api/projects/:id/tasks — with filtering, search, pagination
router.get("/project/:projectId", auth, async (req, res) => {
  try {
    const { status, priority, assignedTo, search, page = 1, limit = 20 } = req.query;
    const filter = { project: req.params.projectId };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (search) filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [data, total] = await Promise.all([
      Task.find(filter)
        .populate("assignedTo", "fullName email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Task.countDocuments(filter),
    ]);

    res.json({ data, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/tasks
router.post("/", auth, async (req, res) => {
  try {
    const { title, description, priority, status, deadline, project, assignedTo } = req.body;
    if (!title || !project) return res.status(400).json({ message: "Title and project required" });

    const task = await Task.create({ title, description, priority, status, deadline, project, assignedTo });

    await Activity.create({
      type: "task_created", project, user: req.user._id,
      details: `${req.user.fullName} a créé la tâche "${task.title}"`,
    });

    if (assignedTo && assignedTo !== req.user._id.toString()) {
      await Notification.create({
        user: assignedTo, type: "task_assigned",
        message: `Vous avez été assigné à la tâche "${task.title}"`,
      });
    }

    const populated = await task.populate("assignedTo", "fullName email");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/tasks/:id
router.get("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate("assignedTo", "fullName email");
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/tasks/:id
router.put("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Check project membership
    const project = await Project.findById(task.project);
    const isMember =
      project.owner.toString() === req.user._id.toString() ||
      project.members.some((m) => m.toString() === req.user._id.toString());
    if (!isMember) return res.status(403).json({ message: "Access denied" });

    const { title, description, priority, status, deadline, assignedTo } = req.body;
    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority) task.priority = priority;
    if (status) task.status = status;
    if (deadline !== undefined) task.deadline = deadline;
    if (assignedTo !== undefined) task.assignedTo = assignedTo || null;

    await task.save();
    const populated = await task.populate("assignedTo", "fullName email");
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/tasks/:id/status
router.patch("/:id/status", auth, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["à faire", "en cours", "terminé"];
    if (!validStatuses.includes(status))
      return res.status(400).json({ message: "Invalid status" });

    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Only assigned user or owner can update status
    const project = await Project.findById(task.project);
    const isOwner = project.owner.toString() === req.user._id.toString();
    const isAssigned = task.assignedTo && task.assignedTo.toString() === req.user._id.toString();
    if (!isOwner && !isAssigned) return res.status(403).json({ message: "Access denied" });

    const oldStatus = task.status;
    task.status = status;
    await task.save();

    await Activity.create({
      type: "task_status_changed", project: task.project, user: req.user._id,
      details: `${req.user.fullName} a changé le statut de "${task.title}" de "${oldStatus}" à "${status}"`,
    });

    if (task.assignedTo && task.assignedTo.toString() !== req.user._id.toString()) {
      await Notification.create({
        user: task.assignedTo, type: "status_changed",
        message: `Le statut de "${task.title}" a été changé à "${status}"`,
      });
    }

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/tasks/:id
router.delete("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    await Activity.create({
      type: "task_deleted", project: task.project, user: req.user._id,
      details: `${req.user.fullName} a supprimé la tâche "${task.title}"`,
    });

    await task.deleteOne();
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
