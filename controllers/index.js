const SubjectModel = require("../models/subject");
const Controller = {};

// method get sẽ thực hiện lấy tất cả các subject từ table Subject
Controller.get = async (req, res) => {
    /**
     * Bước 1: Thực hiện lấy tất cả các subject từ table Subject bằng method getSubjects của SubjectModel mà ta đã tạo
     * Bước 2: Trả về thông tin của các subject đã lấy
     */
    try {
        const subjects = await SubjectModel.getSubjects();
        return res.status(200).json(subjects);
    } catch (error) {
        console.log(error);
        res.status(500).send("Error getting subjects");
    }
};

// method getOne sẽ thực hiện lấy thông tin của subject dựa vào id
Controller.getOne = async (req, res) => {
    /**
     * Bước 1: Lấy id của subject từ param của request
     * Bước 2: Thực hiện lấy thông tin của subject dựa vào id bằng method getOneSubject của SubjectModel mà ta đã tạo
     * Bước 3: Nếu subject tồn tại thì trả về thông tin của subject
     * Bước 4: Xử lý lỗi nếu có
     */
    try {
        const { id } = req.params;
        const subject = await SubjectModel.getOneSubject(id);
        if (subject) {
            return res.status(200).json(subject);
        }
    } catch (error) {
        console.log(error);
        res.status(500).send("Error getting subject");
    }
};

// method create sẽ thực hiện tạo mới một subject
Controller.create = async (req, res) => {
    /**
     * Bước 1: Lấy thông tin của subject từ body của request
     * Bước 2: Thực hiện tạo mới subject bằng method createSubject của SubjectModel mà ta đã tạo
     * Bước 3: Trả về thông tin của subject đã tạo
     * Bước 4: Xử lý lỗi nếu có
     */
    try {
        const subjectData = req.body;
        const newSubject = await SubjectModel.createSubject(subjectData);
        return res.status(201).json(newSubject);
    } catch (error) {
        console.log(error);
        res.status(500).send("Error creating subject");
    }
};

// method update sẽ thực hiện cập nhật thông tin của subject
Controller.update = async (req, res) => {
    /**
     * Bước 1: Lấy id của subject từ param của request
     * Bước 2: Lấy thông tin cần cập nhật của subject từ body của request
     * Bước 3: Thực hiện cập nhật thông tin của subject bằng method updateSubject của SubjectModel mà ta đã tạo
     * Bước 4: Trả về thông tin của subject đã cập nhật
     * Bước 5: Xử lý lỗi nếu có
     */
    try {
        const { id } = req.params;
        const subjectData = req.body;
        const updatedSubject = await SubjectModel.updateSubject(
            id,
            subjectData,
        );
        return res.status(200).json(updatedSubject);
    } catch (error) {
        console.log(error);
        res.status(500).send("Error updating subject");
    }
};

// method delete sẽ thực hiện xóa subject
Controller.delete = async (req, res) => {
    /**
     * Bước 1: Lấy id của subject từ param của request
     * Bước 2: Thực hiện xóa subject bằng method deleteSubject của SubjectModel
     * Bước 3: Trả về thông báo xóa thành công
     * Bước 4: Xử lý lỗi nếu có
     */
    try {
        const { id } = req.params;
        await SubjectModel.deleteSubject(id); // ✅ Chỉ cần truyền id, model tự query name
        return res
            .status(200)
            .json({ message: "Subject deleted successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).send("Error deleting subject");
    }
};

// method save sẽ xử lý cả create và update từ form submission
Controller.save = async (req, res) => {
    /**
     * Bước 1: Kiểm tra xem có id không để phân biệt create hay update
     * Bước 2: Nếu có id thì update, không thì create
     * Bước 3: Redirect về trang chủ sau khi thành công
     */
    try {
        const { id, name, type, semester, faculty, image } = req.body;
        const subjectData = { name, type, semester, faculty, image };

        if (id) {
            // Update existing subject
            await SubjectModel.updateSubject(id, subjectData);
        } else {
            // Create new subject
            await SubjectModel.createSubject(subjectData);
        }

        // Redirect về trang chủ
        res.redirect("/");
    } catch (error) {
        console.log(error);
        res.status(500).send("Error saving subject");
    }
};
module.exports = Controller;
