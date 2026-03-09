# 📖 So sánh Code Cũ vs Code Mới (AWS SDK v3)

## 🎯 1. DynamoDBClient vs DynamoDBDocumentClient

### ❌ DynamoDBClient (Low-level - PHỨC TẠP)

```javascript
const { DynamoDBClient, PutItemCommand } = require("@aws-sdk/client-dynamodb");

// Phải convert sang DynamoDB native format
const params = {
    TableName: "Subjects",
    Item: {
        id: { S: "123" }, // String type
        name: { S: "Math" }, // String type
        semester: { N: "1" }, // Number type (phải là string!)
        isActive: { BOOL: true }, // Boolean type
        tags: {
            L: [
                // List type
                { S: "algebra" },
                { S: "geometry" },
            ],
        },
    },
};
```

### ✅ DynamoDBDocumentClient (High-level - DỄ DÙNG)

```javascript
const { DynamoDBDocumentClient, PutCommand } = require("@aws-sdk/lib-dynamodb");

// Sử dụng JavaScript native types - TỰ ĐỘNG CONVERT!
const params = {
    TableName: "Subjects",
    Item: {
        id: "123", // ← Đơn giản!
        name: "Math", // ← Đơn giản!
        semester: 1, // ← Number thật!
        isActive: true, // ← Boolean thật!
        tags: ["algebra", "geometry"], // ← Array thật!
    },
};
```

---

## 🔥 2. S3 Upload - Code Cũ vs Code Mới

### 📦 **@aws-sdk/lib-storage** - Để làm gì?

- Cung cấp class `Upload` để upload file LỚN lên S3
- Tự động chia nhỏ file thành nhiều phần (multipart upload)
- Tối ưu hiệu suất và xử lý lỗi tốt hơn

### 🔴 CODE CŨ (AWS SDK v2 style) - Dùng trong code hiện tại

```javascript
// file: service/file.service.js
const { s3 } = require("../utils/aws-helper");

const uploadFile = async (file) => {
    const uploadParams = {
        Bucket: process.env.BUCKET_NAME,
        Body: file.buffer,
        Key: filePath,
        ContentType: file.mimetype,
    };

    // Sử dụng wrapper cũ với .promise()
    const data = await s3.upload(uploadParams).promise();
    console.log(data.Location); // URL của file
    return data;
};
```

### 🟢 CODE MỚI (AWS SDK v3 style) - Khuyên dùng cho code mới

#### Cách 1: Dùng s3Helper

```javascript
// file: service/file.service.NEW.js
const { s3Helper } = require("../utils/aws-helper");

const uploadFile = async (file) => {
    const uploadParams = {
        Bucket: process.env.BUCKET_NAME,
        Body: file.buffer,
        Key: filePath,
        ContentType: file.mimetype,
    };

    // Sử dụng async/await trực tiếp - KHÔNG CẦN .promise()
    const data = await s3Helper.uploadFile(uploadParams);
    console.log(data.Location); // URL của file
    return data;
};
```

#### Cách 2: Dùng s3Client trực tiếp

```javascript
const { s3Client } = require("../utils/aws-helper");
const { Upload } = require("@aws-sdk/lib-storage");

const uploadFile = async (file) => {
    const uploadParams = {
        Bucket: process.env.BUCKET_NAME,
        Body: file.buffer,
        Key: filePath,
        ContentType: file.mimetype,
    };

    const upload = new Upload({
        client: s3Client,
        params: uploadParams,
    });

    const data = await upload.done();
    return data;
};
```

---

## 🗄️ 3. DynamoDB Operations - Code Cũ vs Code Mới

### 🔴 CODE CŨ (AWS SDK v2 style)

```javascript
// file: models/subject/index.js
const { dynamodb } = require("../../utils/aws-helper");

// CREATE
const createSubject = async (subjectData) => {
    const params = {
        TableName: "Subjects",
        Item: { id: "123", name: "Math" },
    };
    await dynamodb.put(params).promise(); // ← .promise()
};

// READ ALL
const getSubjects = async () => {
    const params = { TableName: "Subjects" };
    const result = await dynamodb.scan(params).promise(); // ← .promise()
    return result.Items;
};

// UPDATE
const updateSubject = async (id, data) => {
    const params = {
        TableName: "Subjects",
        Key: { id },
        UpdateExpression: "set #name = :name",
        ExpressionAttributeNames: { "#name": "name" },
        ExpressionAttributeValues: { ":name": data.name },
        ReturnValues: "ALL_NEW",
    };
    const result = await dynamodb.update(params).promise(); // ← .promise()
    return result.Attributes;
};
```

### 🟢 CODE MỚI (AWS SDK v3 style)

#### Cách 1: Dùng dynamoHelper

```javascript
// file: models/subject/index.NEW.js
const { dynamoHelper } = require("../../utils/aws-helper");

// CREATE
const createSubject = async (subjectData) => {
    const params = {
        TableName: "Subjects",
        Item: { id: "123", name: "Math" },
    };
    await dynamoHelper.put(params); // ← KHÔNG CẦN .promise()
};

// READ ALL
const getSubjects = async () => {
    const params = { TableName: "Subjects" };
    const result = await dynamoHelper.scan(params); // ← KHÔNG CẦN .promise()
    return result.Items;
};

// UPDATE
const updateSubject = async (id, data) => {
    const params = {
        TableName: "Subjects",
        Key: { id },
        UpdateExpression: "set #name = :name",
        ExpressionAttributeNames: { "#name": "name" },
        ExpressionAttributeValues: { ":name": data.name },
        ReturnValues: "ALL_NEW",
    };
    const result = await dynamoHelper.update(params); // ← KHÔNG CẦN .promise()
    return result.Attributes;
};
```

#### Cách 2: Dùng dynamodb client trực tiếp với Commands

```javascript
const { dynamodb } = require("../../utils/aws-helper");
const {
    PutCommand,
    ScanCommand,
    UpdateCommand,
} = require("@aws-sdk/lib-dynamodb");

// CREATE
const createSubject = async (subjectData) => {
    const command = new PutCommand({
        TableName: "Subjects",
        Item: { id: "123", name: "Math" },
    });
    await dynamodb.send(command);
};

// READ ALL
const getSubjects = async () => {
    const command = new ScanCommand({ TableName: "Subjects" });
    const result = await dynamodb.send(command);
    return result.Items;
};

// UPDATE
const updateSubject = async (id, data) => {
    const command = new UpdateCommand({
        TableName: "Subjects",
        Key: { id },
        UpdateExpression: "set #name = :name",
        ExpressionAttributeNames: { "#name": "name" },
        ExpressionAttributeValues: { ":name": data.name },
        ReturnValues: "ALL_NEW",
    });
    const result = await dynamodb.send(command);
    return result.Attributes;
};
```

---

## 📝 Tóm tắt

| Tính năng       | Code Cũ (v2 style)         | Code Mới (v3 style)                                         |
| --------------- | -------------------------- | ----------------------------------------------------------- |
| **S3 Upload**   | `s3.upload().promise()`    | `s3Helper.uploadFile()` hoặc `new Upload()`                 |
| **DynamoDB**    | `dynamodb.put().promise()` | `dynamoHelper.put()` hoặc `dynamodb.send(new PutCommand())` |
| **Promise**     | ✅ Cần `.promise()`        | ❌ KHÔNG cần `.promise()`                                   |
| **Import**      | Ít package hơn             | Cần import Commands                                         |
| **Hiệu suất**   | Tốt                        | Tốt hơn (tree-shaking)                                      |
| **Tương thích** | Code cũ hoạt động          | Code mới, hiện đại                                          |

---

## 💡 Khuyến nghị

1. **Code hiện tại**: Giữ nguyên wrapper `s3` và `dynamodb` → KHÔNG cần sửa gì
2. **Code mới**: Dùng `s3Helper` và `dynamoHelper` → Hiện đại, dễ đọc
3. **Migration**: Từ từ chuyển từ code cũ sang code mới khi refactor

---

## 🎯 Ví dụ Migration

### Before (Code cũ):

```javascript
const { s3, dynamodb } = require("../utils/aws-helper");
await s3.upload(params).promise();
await dynamodb.put(params).promise();
```

### After (Code mới):

```javascript
const { s3Helper, dynamoHelper } = require("../utils/aws-helper");
await s3Helper.uploadFile(params);
await dynamoHelper.put(params);
```

✨ **Đơn giản hơn, rõ ràng hơn, không cần `.promise()`!**
