const { dynamoHelper } = require("../../utils/aws-helper");
const { v4: uuidv4 } = require("uuid"); // Import thư viện uuid để tạo unique ID cho subject

const tableName = "Subjects"; // Tên của table đã tạo trong DynamoDB

// Dầu tiên, chúng ta sẽ tạo một object SubjectModel chứa các method đọc,thêm, sửa,xoá để thao tác với DynamoDB
const SubjectModel = {
    createSubject: async (subjectData) => {
        /**
         * Bước 1: Tạo một unique ID cho subject
         * Bước 2: Tạo một object params chứa thông tin của subject
         * Bước 3: Thực hiện thêm subject vào table Subject
         * Bước 4: Trả về thông tin của subject đã tạo
         * Bước 5: Xử lý lỗi nếu có
         */
        const subjectId = uuidv4(); // Tạo unique ID cho subject
        const params = {
            TableName: tableName, // Tên của table trong DynamoDB
            Item: {
                // Thông tin của subject cần thêm
                id: subjectId,
                name: subjectData.name,
                type: subjectData.type,
                semester: subjectData.semester,
                faculty: subjectData.faculty,
                image: subjectData.image,
            },
        };
        try {
            await dynamoHelper.put(params); // Thêm subject vào table bằng method put
            return { id: subjectId, ...subjectData };
        } catch (error) {
            console.error("Error creating subject:", error);
            throw error;
        }
    },
    // Method getSubjects sẽ thực hiện lấy tất cả các subject từ table Subject
    getSubjects: async () => {
        /**
         * Bước 1: Tạo một object params chứa thông tin của table Subject
         * Bước 2: Thực hiện lấy tất cả các subject từ table Subject bằng method scan
         * Bước 3: Trả về thông tin của các subject đã lấy
         */
        const params = {
            TableName: tableName,
        };
        try {
            const subjects = await dynamoHelper.scan(params);
            return subjects.Items;
        } catch (error) {
            console.error("Error getting subjects:", error);
            throw error;
        }
    },

    // method updateSubject sẽ thực hiện cập nhật thông tin của subject
    updateSubject: async (subjectId, subjectData) => {
        /**
         * Bước 1: Lấy subject cũ để kiểm tra name có thay đổi không
         * Bước 2: Nếu name KHÔNG đổi -> Update bình thường
         * Bước 3: Nếu name ĐỔI -> Delete item cũ và Create item mới (vì name là sort key)
         * Bước 4: Trả về thông tin của subject đã cập nhật
         * Bước 5: Xử lý lỗi nếu có
         */
        try {
            // Lấy subject cũ
            const queryResult = await dynamoHelper.query({
                TableName: tableName,
                KeyConditionExpression: "id = :id",
                ExpressionAttributeValues: {
                    ":id": subjectId,
                },
            });

            const oldSubject = queryResult.Items[0];

            if (!oldSubject) {
                throw new Error("Subject not found");
            }

            // Kiểm tra name có thay đổi không
            const nameChanged = oldSubject.name !== subjectData.name;

            if (nameChanged) {
                // ❗ Name thay đổi -> PHẢI delete item cũ và create item mới
                // Vì DynamoDB KHÔNG CHO PHÉP update sort key
                await dynamoHelper.delete({
                    TableName: tableName,
                    Key: {
                        id: subjectId,
                        name: oldSubject.name, // Delete với name cũ
                    },
                });

                // Create item mới với name mới
                await dynamoHelper.put({
                    TableName: tableName,
                    Item: {
                        id: subjectId, // Giữ nguyên id
                        name: subjectData.name, // Name mới
                        type: subjectData.type,
                        semester: subjectData.semester,
                        faculty: subjectData.faculty,
                        image: subjectData.image,
                    },
                });

                // Trả về item mới
                return {
                    id: subjectId,
                    ...subjectData,
                };
            } else {
                // ✅ Name KHÔNG đổi -> Update bình thường (KHÔNG update name trong expression)
                const params = {
                    TableName: tableName,
                    Key: {
                        id: subjectId,
                        name: oldSubject.name,
                    },
                    UpdateExpression:
                        "set #t = :type, #s = :semester, #f = :faculty, #i = :image",
                    ExpressionAttributeNames: {
                        "#t": "type",
                        "#s": "semester",
                        "#f": "faculty",
                        "#i": "image",
                    },
                    ExpressionAttributeValues: {
                        ":type": subjectData.type,
                        ":semester": subjectData.semester,
                        ":faculty": subjectData.faculty,
                        ":image": subjectData.image,
                    },
                    ReturnValues: "ALL_NEW",
                };

                const updatedSubject = await dynamoHelper.update(params);
                return updatedSubject.Attributes;
            }
        } catch (error) {
            console.error("Error updating subject:", error);
            throw error;
        }
    },

    // method delete sẽ thực hiện xoá subject khỏi table
    deleteSubject: async (subjectId, name) => {
        /**
         * Bước 1: Nếu không có name, query để lấy name từ item cũ
         * Bước 2: Tạo một object params chứa thông tin của subject cần xoá
         * Bước 3: Thực hiện xoá subject bằng method delete
         * Bước 4: Trả về thông tin của subject đã xoá
         * Bước 5: Xử lý lỗi nếu có
         */
        try {
            // Nếu không có name, query để lấy
            let subjectName = name;
            if (!subjectName) {
                const queryResult = await dynamoHelper.query({
                    TableName: tableName,
                    KeyConditionExpression: "id = :id",
                    ExpressionAttributeValues: {
                        ":id": subjectId,
                    },
                });

                const subject = queryResult.Items[0];
                if (!subject) {
                    throw new Error("Subject not found");
                }
                subjectName = subject.name;
            }

            const params = {
                TableName: tableName,
                Key: {
                    id: subjectId,
                    name: subjectName, // ✅ Dùng name đã được xác định
                },
            };

            await dynamoHelper.delete(params);
            return { id: subjectId };
        } catch (error) {
            console.error("Error deleting subject:", error);
            throw error;
        }
    },

    // method getOneSubject sẽ thực hiện lấy thông tin của một subject dựa trên subjectId
    getOneSubject: async (subjectId) => {
        /**
         * Bước 1: Tạo một object params chứa thông tin của subject cần lấy
         * Bước 2: Thực hiện lấy thông tin của subject bằng method query
         * Bước 3: Trả về thông tin của subject đã lấy
         * Bước 4: Xử lý lỗi nếu có
         */
        const params = {
            TableName: tableName,
            KeyConditionExpression: "id = :id", // Điều kiện để lấy subject dựa trên subjectId
            // Giá trị của điều kiện trên
            ExpressionAttributeValues: {
                ":id": subjectId,
            },
        };
        try {
            const data = await dynamoHelper.query(params); // Lấy thông tin của subject dựa trên subjectId
            return data.Items[0]; // Trả về thông tin của subject đã lấy (chỉ có 1 subject)
        } catch (error) {
            console.error("Error getting one subject:", error);
            throw error;
        }
    },
};

module.exports = SubjectModel;
