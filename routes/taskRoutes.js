const express = require("express");
const Task = require("../models/Task");
const User = require("../models/User");
const { isLoggedIn, isAdmin } = require("../middleware/auth");

const router = express.Router();

/* =========================
   HIỂN THỊ TASK
========================= */

router.get("/", isLoggedIn, async (req, res) => {

    let tasks;

    // Admin thấy tất cả
    if (req.session.role === "admin") {
        tasks = await Task.find().populate("users").populate("completedBy");
    } 
    // User thường chỉ thấy task của mình
    else {
        tasks = await Task.find({
            users: req.session.userId
        }).populate("users").populate("completedBy");
    }

    res.render("index", { tasks });
});


/* =========================
   TẠO TASK 
========================= */

router.post("/tasks", isLoggedIn, async (req, res) => {

    const { title, users } = req.body;

    // Nếu là admin
    if (req.session.role === "admin") {

        await Task.create({
            title,
            users: users
                ? (Array.isArray(users) ? users : [users])
                : []
        });

    } else {
        // Nếu là normal → tự động gán cho chính mình
        await Task.create({
            title,
            users: [req.session.userId]
        });
    }

    res.redirect("/");
});


/* =========================
   USER HOÀN THÀNH TASK
========================= */

router.put("/tasks/:id/done", isLoggedIn, async (req, res) => {

    const task = await Task.findById(req.params.id);

    // Không cho hoàn thành nếu user không được phân công
    if (!task.users.includes(req.session.userId)) {
        return res.send("Bạn không được phân công task này");
    }

    // Nếu user chưa hoàn thành thì thêm vào
    if (!task.completedBy.includes(req.session.userId)) {
        task.completedBy.push(req.session.userId);
    }

    // Nếu tất cả user đã hoàn thành
    if (task.completedBy.length === task.users.length) {
        task.isDone = true;
        task.doneAt = new Date();
    }

    await task.save();
    res.redirect("/");
});


/* =========================
   XOÁ TASK (ADMIN)
========================= */

router.delete("/tasks/:id", isLoggedIn, isAdmin, async (req, res) => {
    await Task.findByIdAndDelete(req.params.id);
    res.redirect("/");
});


/* =========================
   ADMIN PHÂN CÔNG USER
========================= */

router.get("/assign/:id", isLoggedIn, isAdmin, async (req, res) => {

    const users = await User.find({ role: "normal" });
    const task = await Task.findById(req.params.id).populate("users");

    res.render("assign", { users, task });
});

router.post("/assign/:id", isLoggedIn, isAdmin, async (req, res) => {

    const task = await Task.findById(req.params.id);

    let userIds = req.body.userId;

    // nếu không chọn ai
    if (!userIds) {
        task.users = [];
    } else {
        // nếu chỉ chọn 1 người
        if (!Array.isArray(userIds)) {
            userIds = [userIds];
        }

        task.users = userIds;
    }

    await task.save();
    res.redirect("/");
});

/* =========================
   LEVEL 1 APIs
========================= */

router.get("/api/tasks", async (req, res) => {
    const tasks = await Task.find().populate("users");
    res.json(tasks);
});

router.get("/api/tasks/user/:username", async (req, res) => {
    const user = await User.findOne({ username: req.params.username });
    if (!user) return res.json([]);
    const tasks = await Task.find({ users: user._id });
    res.json(tasks);
});

router.get("/api/tasks/today", async (req, res) => {

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const tasks = await Task.find({
        createdAt: { $gte: today, $lt: tomorrow }
    });

    res.json(tasks);
});

router.get("/api/tasks/unfinished", async (req, res) => {
    const tasks = await Task.find({ isDone: false });
    res.json(tasks);
});

router.get("/api/tasks/nguyen", async (req, res) => {

    const users = await User.find({
        username: /^nguyen/i
    });

    const ids = users.map(u => u._id);

    const tasks = await Task.find({
        users: { $in: ids }
    });

    res.json(tasks);
});

module.exports = router;
