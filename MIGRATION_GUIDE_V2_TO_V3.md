# 🚀 Hướng Dẫn Migration: AWS SDK v2 → v3 (Loại Bỏ Hoàn Toàn v2)

## 📋 Mục Tiêu

- ❌ Xóa bỏ hoàn toàn code v2 (`.promise()`, wrapper cũ)
- ✅ Chuyển sang AWS SDK v3 100%
- ✅ Sử dụng async/await trực tiếp với Commands

---

## 📦 Bước 1: Kiểm Tra Packages

### ✅ Packages cần có:

```json
{
    "@aws-sdk/client-s3": "^3.1000.0",
    "@aws-sdk/client-dynamodb": "^3.1000.0",
    "@aws-sdk/lib-dynamodb": "^3.xxx.xxx",
    "@aws-sdk/lib-storage": "^3.xxx.xxx"
}
```

### ❌ Packages CẦN XÓA (nếu có):

```json
{
    "aws-sdk": "^2.xxx.xxx" // ← XÓA dòng này nếu có
}
```

### 🔧 Chạy lệnh:

```bash
# Xóa aws-sdk v2 (nếu có)
npm uninstall aws-sdk

# Cài đặt đầy đủ v3
npm install @aws-sdk/client-s3 @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb @aws-sdk/lib-storage
```

---

## 📝 Bước 2: Update File `utils/aws-helper.js`

### ❌ XÓA BỎ: Wrapper v2 style

```javascript
// ❌ XÓA ĐOẠN NÀY (nếu có)
const s3 = {
    upload: (params) => {
        const upload = new Upload({
            client: s3Client,
            params: params,
        });
        return {
            promise: () => upload.done(),
        };
    },
};
```

### ✅ GIỮ LẠI: Code v3 thuần túy

**File hoàn chỉnh: `utils/aws-helper.js`**

```javascript
// Export S3 và DynamoDB cho AWS SDK v3
const { S3Client } = require("@aws-sdk/client-s3");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient } = require("@aws-sdk/lib-dynamodb");
const { Upload } = require("@aws-sdk/lib-storage");
require("dotenv").config();

// Cấu hình credentials
const awsConfig = {
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
};

// Khởi tạo S3 Client
const s3Client = new S3Client(awsConfig);

// Khởi tạo DynamoDB Clients
const dynamoDBClient = new DynamoDBClient(awsConfig);
const dynamodb = DynamoDBDocumentClient.from(dynamoDBClient);

// ========== S3 HELPER (AWS SDK v3 ONLY) ==========
const s3Helper = {
    // Upload file với Upload class (multipart support)
    uploadFile: async (params) => {
        const upload = new Upload({
            client: s3Client,
            params: params,
        });
        return await upload.done();
    },
};

// ========== DYNAMODB HELPER (AWS SDK v3 ONLY) ==========
const dynamoHelper = {
    // Put item
    put: async (params) => {
        const { PutCommand } = require("@aws-sdk/lib-dynamodb");
        const command = new PutCommand(params);
        return await dynamodb.send(command);
    },

    // Get item
    get: async (params) => {
        const { GetCommand } = require("@aws-sdk/lib-dynamodb");
        const command = new GetCommand(params);
        return await dynamodb.send(command);
    },

    // Scan table
    scan: async (params) => {
        const { ScanCommand } = require("@aws-sdk/lib-dynamodb");
        const command = new ScanCommand(params);
        return await dynamodb.send(command);
    },

    // Query items
    query: async (params) => {
        const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
        const command = new QueryCommand(params);
        return await dynamodb.send(command);
    },

    // Update item
    update: async (params) => {
        const { UpdateCommand } = require("@aws-sdk/lib-dynamodb");
        const command = new UpdateCommand(params);
        return await dynamodb.send(command);
    },

    // Delete item
    delete: async (params) => {
        const { DeleteCommand } = require("@aws-sdk/lib-dynamodb");
        const command = new DeleteCommand(params);
        return await dynamodb.send(command);
    },
};

// Export chỉ v3 helpers
module.exports = {
    s3Client,
    dynamoDBClient,
    dynamodb,
    s3Helper,
    dynamoHelper,
};
```

---

## 📝 Bước 3: Update File `service/file.service.js`

### ❌ CODE CŨ (v2 style):

```javascript
const { s3 } = require("../utils/aws-helper");

const uploadFile = async (file) => {
    // ... validation code ...

    const uploadParams = {
        Bucket: process.env.BUCKET_NAME,
        Body: file?.buffer,
        Key: filePath,
        ContentType: file?.mimetype,
    };

    try {
        // ❌ v2 style với .promise()
        const data = await s3.upload(uploadParams).promise();

        console.log(`File uploaded successfully. ${data.Location}`);
        const fileName = `${process.env.CLOUDFRONT_URL}${data.Key}`;
        return fileName;
    } catch (err) {
        // error handling
    }
};
```

### ✅ CODE MỚI (v3 style):

**Thay đổi:**

**1. Import:**

```javascript
// ❌ Cũ
const { s3 } = require("../utils/aws-helper");

// ✅ Mới
const { s3Helper } = require("../utils/aws-helper");
```

**2. Upload method:**

```javascript
// ❌ Cũ
const data = await s3.upload(uploadParams).promise();

// ✅ Mới
const data = await s3Helper.uploadFile(uploadParams);
```

**File hoàn chỉnh: `service/file.service.js`**

```javascript
require("dotenv").config();
const { s3Helper } = require("../utils/aws-helper"); // ✅ v3

const randomString = (numberCharacter) => {
    return `${Math.random()
        .toString(36)
        .substring(2, numberCharacter + 2)}`;
};

const FILE_TYPE_MATCH = [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/gif",
    "video/mp3",
    "video/mp4",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "application/vnd.rar",
    "application/zip",
];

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
        // ✅ AWS SDK v3 - KHÔNG CẦN .promise()
        const data = await s3Helper.uploadFile(uploadParams);

        console.log(`File uploaded successfully. ${data.Location}`);
        const fileName = `${process.env.CLOUDFRONT_URL}${data.Key}`;
        return fileName;
    } catch (err) {
        console.error("Error uploading file to AWS S3:", err);
        throw new Error("Upload file to AWS S3 failed");
    }
};

module.exports = {
    uploadFile,
};
```

---

## 📝 Bước 4: Update File `models/subject/index.js`

### ❌ CODE CŨ (v2 style):

```javascript
const { dynamodb } = require("../../utils/aws-helper");

// CREATE
await dynamodb.put(params).promise(); // ❌ .promise()

// READ
const subjects = await dynamodb.scan(params).promise(); // ❌ .promise()

// UPDATE
const updated = await dynamodb.update(params).promise(); // ❌ .promise()

// DELETE
await dynamodb.delete(params).promise(); // ❌ .promise()

// QUERY
const data = await dynamodb.query(params).promise(); // ❌ .promise()
```

### ✅ CODE MỚI (v3 style):

**File hoàn chỉnh: `models/subject/index.js`**

```javascript
const { dynamoHelper } = require("../../utils/aws-helper"); // ✅ v3
const { v4: uuidv4 } = require("uuid");

const tableName = "Subjects";

const SubjectModel = {
    // ========== CREATE ==========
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
            // ✅ v3 - KHÔNG CẦN .promise()
            await dynamoHelper.put(params);
            return { id: subjectId, ...subjectData };
        } catch (error) {
            console.error("Error creating subject:", error);
            throw error;
        }
    },

    // ========== READ ALL ==========
    getSubjects: async () => {
        const params = {
            TableName: tableName,
        };

        try {
            // ✅ v3 - KHÔNG CẦN .promise()
            const result = await dynamoHelper.scan(params);
            return result.Items;
        } catch (error) {
            console.error("Error getting subjects:", error);
            throw error;
        }
    },

    // ========== UPDATE ==========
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
            // ✅ v3 - KHÔNG CẦN .promise()
            const result = await dynamoHelper.update(params);
            return result.Attributes;
        } catch (error) {
            console.error("Error updating subject:", error);
            throw error;
        }
    },

    // ========== DELETE ==========
    deleteSubject: async (subjectId, name) => {
        const params = {
            TableName: tableName,
            Key: {
                id: subjectId,
                name: name,
            },
        };

        try {
            // ✅ v3 - KHÔNG CẦN .promise()
            await dynamoHelper.delete(params);
            return { id: subjectId };
        } catch (error) {
            console.error("Error deleting subject:", error);
            throw error;
        }
    },

    // ========== GET ONE ==========
    getOneSubject: async (subjectId) => {
        const params = {
            TableName: tableName,
            KeyConditionExpression: "id = :id",
            ExpressionAttributeValues: {
                ":id": subjectId,
            },
        };

        try {
            // ✅ v3 - KHÔNG CẦN .promise()
            const result = await dynamoHelper.query(params);
            return result.Items[0];
        } catch (error) {
            console.error("Error getting one subject:", error);
            throw error;
        }
    },
};

module.exports = SubjectModel;
```

---

## 📊 Bước 5: So Sánh Thay Đổi

### 🔄 Bảng Mapping v2 → v3

| v2 (Cũ)                             | v3 (Mới)                                | Ghi chú              |
| ----------------------------------- | --------------------------------------- | -------------------- |
| `const { s3 } = require(...)`       | `const { s3Helper } = require(...)`     | Import helper mới    |
| `s3.upload(params).promise()`       | `s3Helper.uploadFile(params)`           | Không cần .promise() |
| `const { dynamodb } = require(...)` | `const { dynamoHelper } = require(...)` | Import helper mới    |
| `dynamodb.put(params).promise()`    | `dynamoHelper.put(params)`              | Không cần .promise() |
| `dynamodb.scan(params).promise()`   | `dynamoHelper.scan(params)`             | Không cần .promise() |
| `dynamodb.query(params).promise()`  | `dynamoHelper.query(params)`            | Không cần .promise() |
| `dynamodb.update(params).promise()` | `dynamoHelper.update(params)`           | Không cần .promise() |
| `dynamodb.delete(params).promise()` | `dynamoHelper.delete(params)`           | Không cần .promise() |

---

## ✅ Bước 6: Checklist Migration

### 📋 Kiểm tra từng file:

#### ✅ `utils/aws-helper.js`

- [ ] Xóa hết wrapper v2 (const s3 = { upload: ... })
- [ ] Chỉ export: `s3Helper`, `dynamoHelper`, `s3Client`, `dynamodb`
- [ ] Helper functions sử dụng Commands (PutCommand, ScanCommand...)
- [ ] KHÔNG có `.promise()` ở đâu cả

#### ✅ `service/file.service.js`

- [ ] Import: `const { s3Helper } = require(...)`
- [ ] Sử dụng: `await s3Helper.uploadFile(params)`
- [ ] KHÔNG có `.promise()`

#### ✅ `models/subject/index.js`

- [ ] Import: `const { dynamoHelper } = require(...)`
- [ ] Tất cả methods sử dụng `dynamoHelper.xxx(params)`
- [ ] KHÔNG có `.promise()` ở đâu cả

#### ✅ `package.json`

- [ ] KHÔNG có `"aws-sdk": "^2.xxx.xxx"`
- [ ] Có đầy đủ:
    - `@aws-sdk/client-s3`
    - `@aws-sdk/client-dynamodb`
    - `@aws-sdk/lib-dynamodb`
    - `@aws-sdk/lib-storage`

---

## 🧪 Bước 7: Testing

### 1️⃣ Test S3 Upload

```javascript
// Test trong controller hoặc route
const result = await uploadFile(file);
console.log("Upload success:", result);
```

### 2️⃣ Test DynamoDB CRUD

```javascript
// CREATE
const newSubject = await SubjectModel.createSubject({
    name: 'Test',
    type: 'Core',
    semester: 1,
    faculty: 'IT',
    image: 'https://...'
});

// READ
const subjects = await SubjectModel.getSubjects();

// UPDATE
const updated = await SubjectModel.updateSubject('id', {...});

// DELETE
await SubjectModel.deleteSubject('id', 'name');
```

---

## 🔍 Bước 8: Tìm & Xóa Code v2 Còn Sót

### 🔎 Search trong toàn bộ project:

**1. Tìm `.promise()`**

```bash
# Windows
findstr /s /i ".promise()" *.js

# Mac/Linux
grep -r ".promise()" --include="*.js" .
```

**2. Tìm `aws-sdk` v2**

```bash
# Windows
findstr /s /i "require.*aws-sdk" *.js

# Mac/Linux
grep -r "require.*aws-sdk" --include="*.js" .
```

**3. Kiểm tra package.json**

```bash
# Mở file và tìm "aws-sdk"
cat package.json | grep "aws-sdk"
```

### ❌ Nếu tìm thấy → XÓA và thay bằng code v3

---

## 📖 Bước 9: Tài Liệu Tham Khảo

### 🔗 Links hữu ích:

- **AWS SDK v3 Docs**: https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/
- **Migration Guide**: https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/migrating-to-v3.html
- **S3 Client**: https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/s3/
- **DynamoDB DocumentClient**: https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/lib-dynamodb/

---

## 🎯 Tổng Kết Quy Trình

```
1. Xóa aws-sdk v2 khỏi package.json
   ↓
2. Cài đặt đầy đủ @aws-sdk/* packages
   ↓
3. Update utils/aws-helper.js (xóa wrapper v2, chỉ giữ v3)
   ↓
4. Update service/file.service.js
   - Import s3Helper
   - Xóa .promise()
   ↓
5. Update models/subject/index.js
   - Import dynamoHelper
   - Xóa .promise()
   ↓
6. Test toàn bộ chức năng
   ↓
7. Search & destroy code v2 còn sót
   ↓
8. Deploy & celebrate! 🎉
```

---

## ⚠️ Lưu Ý Quan Trọng

### 🚨 SAU KHI MIGRATION:

1. ❌ KHÔNG còn `.promise()` ở đâu cả
2. ❌ KHÔNG còn `aws-sdk` v2 trong package.json
3. ✅ Tất cả commands đều async/await trực tiếp
4. ✅ Code ngắn gọn, hiện đại hơn
5. ✅ Bundle size nhỏ hơn (tree-shaking)

### 💡 Tips:

- Backup code trước khi migrate
- Test từng phần một
- Commit sau mỗi file update thành công
- Đọc error message kỹ nếu có lỗi

---

## 🎉 Kết Luận

**Sau khi hoàn thành, project của bạn sẽ:**

- ✅ 100% AWS SDK v3
- ✅ Code sạch, hiện đại
- ✅ Không còn dependency v2
- ✅ Bundle size nhỏ hơn
- ✅ Performance tốt hơn

**Happy Coding! 🚀**
