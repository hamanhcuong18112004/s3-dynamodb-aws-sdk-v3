# 🔄 So Sánh Code: AWS SDK v2 vs v3

## 📁 File: `service/file.service.js`

### ❌ CODE CŨ (v2):

```javascript
require("dotenv").config();
const { s3 } = require("../utils/aws-helper");

const uploadFile = async (file) => {
    const filePath = `${randomString(4)}-${new Date().getTime()}-${file?.originalname}`;

    if (FILE_TYPE_MATCH.indexOf(file.mimetype) === -1) {
        throw new Error(`${file?.originalname} is invalid!`);
    }

    const uploadParams = {
        Bucket: process.env.BUCKET_NAME,
        Body: file?.buffer,
        Key: filePath,
        ContentType: file?.mimetype,
    };

    try {
        const data = await s3.upload(uploadParams).promise(); // ❌ .promise()

        console.log(`File uploaded successfully. ${data.Location}`);
        const fileName = `${process.env.CLOUDFRONT_URL}${data.Key}`;
        return fileName;
    } catch (err) {
        console.error("Error uploading file to AWS S3:", err);
        throw new Error("Upload file to AWS S3 failed");
    }
};
```

### ✅ CODE MỚI (v3):

```javascript
require("dotenv").config();
const { s3Helper } = require("../utils/aws-helper"); // ← Thay đổi 1

const uploadFile = async (file) => {
    const filePath = `${randomString(4)}-${new Date().getTime()}-${file?.originalname}`;

    if (FILE_TYPE_MATCH.indexOf(file.mimetype) === -1) {
        throw new Error(`${file?.originalname} is invalid!`);
    }

    const uploadParams = {
        Bucket: process.env.BUCKET_NAME,
        Body: file?.buffer,
        Key: filePath,
        ContentType: file?.mimetype,
    };

    try {
        const data = await s3Helper.uploadFile(uploadParams); // ← Thay đổi 2: Xóa .promise()

        console.log(`File uploaded successfully. ${data.Location}`);
        const fileName = `${process.env.CLOUDFRONT_URL}${data.Key}`;
        return fileName;
    } catch (err) {
        console.error("Error uploading file to AWS S3:", err);
        throw new Error("Upload file to AWS S3 failed");
    }
};
```

### 📊 Thay đổi:

| v2                            | v3                            |
| ----------------------------- | ----------------------------- |
| `const { s3 }`                | `const { s3Helper }`          |
| `s3.upload(params).promise()` | `s3Helper.uploadFile(params)` |

---

## 📁 File: `models/subject/index.js`

### ❌ CODE CŨ (v2):

```javascript
const { dynamodb } = require("../../utils/aws-helper");
const { v4: uuidv4 } = require("uuid");

const tableName = "Subjects";

const SubjectModel = {
    // CREATE
    createSubject: async (subjectData) => {
        const subjectId = uuidv4();
        const params = {
            TableName: tableName,
            Item: {
                id: subjectId,
                name: subjectData.name,
                type: subjectData.type,
                semester: subjectData.semester,
                faculty: subjectData.faculty,
                image: subjectData.image,
            },
        };
        try {
            await dynamodb.put(params).promise(); // ❌ .promise()
            return { id: subjectId, ...subjectData };
        } catch (error) {
            console.error("Error creating subject:", error);
            throw error;
        }
    },

    // READ ALL
    getSubjects: async () => {
        const params = {
            TableName: tableName,
        };
        try {
            const subjects = await dynamodb.scan(params).promise(); // ❌ .promise()
            return subjects.Items;
        } catch (error) {
            console.error("Error getting subjects:", error);
            throw error;
        }
    },

    // UPDATE
    updateSubject: async (subjectId, subjectData) => {
        const params = {
            TableName: tableName,
            Key: {
                id: subjectId,
                name: subjectData.name,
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

        try {
            const updatedSubject = await dynamodb.update(params).promise(); // ❌ .promise()
            return updatedSubject.Attributes;
        } catch (error) {
            console.error("Error updating subject:", error);
            throw error;
        }
    },

    // DELETE
    deleteSubject: async (subjectId, name) => {
        const params = {
            TableName: tableName,
            Key: {
                id: subjectId,
                name: name,
            },
        };
        try {
            await dynamodb.delete(params).promise(); // ❌ .promise()
            return { id: subjectId };
        } catch (error) {
            console.error("Error deleting subject:", error);
            throw error;
        }
    },

    // GET ONE
    getOneSubject: async (subjectId) => {
        const params = {
            TableName: tableName,
            KeyConditionExpression: "id = :id",
            ExpressionAttributeValues: {
                ":id": subjectId,
            },
        };
        try {
            const data = await dynamodb.query(params).promise(); // ❌ .promise()
            return data.Items[0];
        } catch (error) {
            console.error("Error getting one subject:", error);
            throw error;
        }
    },
};

module.exports = SubjectModel;
```

### ✅ CODE MỚI (v3):

```javascript
const { dynamoHelper } = require("../../utils/aws-helper"); // ← Thay đổi 1
const { v4: uuidv4 } = require("uuid");

const tableName = "Subjects";

const SubjectModel = {
    // CREATE
    createSubject: async (subjectData) => {
        const subjectId = uuidv4();
        const params = {
            TableName: tableName,
            Item: {
                id: subjectId,
                name: subjectData.name,
                type: subjectData.type,
                semester: subjectData.semester,
                faculty: subjectData.faculty,
                image: subjectData.image,
            },
        };
        try {
            await dynamoHelper.put(params); // ← Thay đổi 2: Xóa .promise()
            return { id: subjectId, ...subjectData };
        } catch (error) {
            console.error("Error creating subject:", error);
            throw error;
        }
    },

    // READ ALL
    getSubjects: async () => {
        const params = {
            TableName: tableName,
        };
        try {
            const result = await dynamoHelper.scan(params); // ← Thay đổi 3: Xóa .promise()
            return result.Items;
        } catch (error) {
            console.error("Error getting subjects:", error);
            throw error;
        }
    },

    // UPDATE
    updateSubject: async (subjectId, subjectData) => {
        const params = {
            TableName: tableName,
            Key: {
                id: subjectId,
                name: subjectData.name,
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

        try {
            const result = await dynamoHelper.update(params); // ← Thay đổi 4: Xóa .promise()
            return result.Attributes;
        } catch (error) {
            console.error("Error updating subject:", error);
            throw error;
        }
    },

    // DELETE
    deleteSubject: async (subjectId, name) => {
        const params = {
            TableName: tableName,
            Key: {
                id: subjectId,
                name: name,
            },
        };
        try {
            await dynamoHelper.delete(params); // ← Thay đổi 5: Xóa .promise()
            return { id: subjectId };
        } catch (error) {
            console.error("Error deleting subject:", error);
            throw error;
        }
    },

    // GET ONE
    getOneSubject: async (subjectId) => {
        const params = {
            TableName: tableName,
            KeyConditionExpression: "id = :id",
            ExpressionAttributeValues: {
                ":id": subjectId,
            },
        };
        try {
            const result = await dynamoHelper.query(params); // ← Thay đổi 6: Xóa .promise()
            return result.Items[0];
        } catch (error) {
            console.error("Error getting one subject:", error);
            throw error;
        }
    },
};

module.exports = SubjectModel;
```

### 📊 Thay đổi:

| v2                                  | v3                            |
| ----------------------------------- | ----------------------------- |
| `const { dynamodb }`                | `const { dynamoHelper }`      |
| `dynamodb.put(params).promise()`    | `dynamoHelper.put(params)`    |
| `dynamodb.scan(params).promise()`   | `dynamoHelper.scan(params)`   |
| `dynamodb.query(params).promise()`  | `dynamoHelper.query(params)`  |
| `dynamodb.update(params).promise()` | `dynamoHelper.update(params)` |
| `dynamodb.delete(params).promise()` | `dynamoHelper.delete(params)` |

---

## 🎯 Tóm Tắt

### 🔑 Quy Tắc Chuyển Đổi:

1. **Import:**

    ```javascript
    // v2
    const { s3, dynamodb } = require("...");

    // v3
    const { s3Helper, dynamoHelper } = require("...");
    ```

2. **Xóa `.promise()`:**

    ```javascript
    // v2
    await xxxxxx.promise();

    // v3
    await xxxxxx;
    ```

3. **S3 Upload:**

    ```javascript
    // v2
    s3.upload(params).promise();

    // v3
    s3Helper.uploadFile(params);
    ```

4. **DynamoDB Operations:**

    ```javascript
    // v2
    dynamodb.xxx(params).promise();

    // v3
    dynamoHelper.xxx(params);
    ```

---

## ✅ Kết Quả

**Code v3:**

- ✅ Ngắn gọn hơn (không có `.promise()`)
- ✅ Hiện đại hơn
- ✅ Dễ đọc hơn
- ✅ Bundle size nhỏ hơn
- ✅ Performance tốt hơn

**Chỉ cần thay 2 điều:**

1. Import name
2. Xóa `.promise()`

Đơn giản vậy thôi! 🎉
