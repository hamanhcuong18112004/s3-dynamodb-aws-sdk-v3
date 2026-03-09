const express = require("express"); // Import thư viện express
const router = express.Router(); // Khởi tạo một router từ express
const subjectController = require("../controllers"); // Import controller từ file controllers/index.js

router.get("/", subjectController.get); // API endpoint lấy tất cả các subject
router.get("/:id", subjectController.getOne); // API endpoint lấy thông tin của subject dựa vào id
router.post("/", subjectController.create); // API endpoint tạo mới một subject
router.post("/save", subjectController.save); // API endpoint tạo mới hoặc cập nhật subject (từ form)
router.put("/:id", subjectController.update); // API endpoint cập nhật thông tin của subject
router.delete("/:id", subjectController.delete); // API endpoint xóa subject

module.exports = router;
