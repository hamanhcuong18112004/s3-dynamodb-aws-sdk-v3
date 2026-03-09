const express = require("express");
const app = express();

const subjectRoute = require("./subject.route");

// Route để render trang chủ
app.get("/", (req, res) => {
    res.render("index");
});

// API routes cho subjects
app.use("/api/subjects", subjectRoute);

module.exports = app;
