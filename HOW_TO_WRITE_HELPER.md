# 🧠 Tư Duy Viết AWS Helper Functions từ Docs

## 🎯 Vấn đề: Docs AWS SDK v3 không có "helper", chỉ có Commands!

Khi vào docs AWS SDK v3, bạn sẽ thấy:

- ✅ `PutObjectCommand` - Class
- ✅ `GetObjectCommand` - Class
- ✅ `S3Client` - Class
- ❌ KHÔNG có sẵn `uploadFile()`, `getObject()` helper functions

→ **Vậy làm sao để viết helper?**

---

## 📖 Bước 1: Hiểu Pattern của AWS SDK v3

### 🔑 Pattern cơ bản (QUAN TRỌNG!)

```javascript
// ========== PATTERN CHUNG ==========
// 1. Import Client và Command
const { ServiceClient, ActionCommand } = require("@aws-sdk/client-service");

// 2. Khởi tạo Client
const client = new ServiceClient(config);

// 3. Tạo Command với params
const command = new ActionCommand(params);

// 4. Send command và await kết quả
const result = await client.send(command);
```

### 📝 Ví dụ cụ thể với S3

```javascript
// 1. Import
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

// 2. Khởi tạo Client
const s3Client = new S3Client({
    region: 'ap-southeast-1',
    credentials: { ... }
});

// 3. Tạo Command
const command = new PutObjectCommand({
    Bucket: 'my-bucket',
    Key: 'file.txt',
    Body: Buffer.from('hello')
});

// 4. Send và await
const result = await s3Client.send(command);
```

---

## 🔍 Bước 2: Đọc Docs để tìm Commands

### 📌 Cách tìm trong Docs:

1. **Vào trang chủ AWS SDK v3**: https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/
2. **Chọn service** (ví dụ: `@aws-sdk/client-s3`)
3. **Tìm trong phần "Types"** hoặc search box
4. **Các loại docs bạn sẽ thấy:**

| Type        | Ý nghĩa             | Ví dụ                                  |
| ----------- | ------------------- | -------------------------------------- |
| **Client**  | Service client      | `S3Client`, `DynamoDBClient`           |
| **Command** | Action để thực hiện | `PutObjectCommand`, `GetObjectCommand` |
| **Input**   | Params cho Command  | `PutObjectCommandInput`                |
| **Output**  | Kết quả trả về      | `PutObjectCommandOutput`               |

---

## 🎨 Bước 3: Tư Duy Viết Helper Function

### 🧩 Công thức chuyển từ Command → Helper:

```
Command Name → Helper Function Name
├─ PutObjectCommand → putObject()
├─ GetObjectCommand → getObject()
├─ DeleteObjectCommand → deleteObject()
└─ ListObjectsV2Command → listObjects()
```

### ✍️ Template để viết helper:

```javascript
// TEMPLATE CƠ BẢN
const helperName = async (params) => {
    // 1. Tạo command với params
    const command = new XxxCommand(params);

    // 2. Gửi command qua client
    const result = await client.send(command);

    // 3. Trả về kết quả
    return result;
};
```

---

## 🛠️ Bước 4: Ví dụ Thực Tế - S3 Helper

### 📚 Step-by-step: Từ Docs → Code

#### **Bước A: Tìm Command trong Docs**

Vào docs → Search "PutObjectCommand" → Thấy:

```
Class: PutObjectCommand
Input: PutObjectCommandInput {
  Bucket: string,
  Key: string,
  Body: Buffer | Readable | string,
  ContentType?: string,
  ACL?: string,
  ...
}
Output: PutObjectCommandOutput {
  ETag: string,
  ...
}
```

#### **Bước B: Viết Helper dựa trên Pattern**

```javascript
// 1. Import Command
const { PutObjectCommand } = require("@aws-sdk/client-s3");

// 2. Viết helper function
const s3Helper = {
    putObject: async (params) => {
        // Tạo command với params từ docs
        const command = new PutObjectCommand(params);

        // Send qua s3Client
        const result = await s3Client.send(command);

        // Return kết quả
        return result;
    },
};
```

#### **Bước C: Sử dụng helper**

```javascript
// Gọi helper với params từ docs
const result = await s3Helper.putObject({
    Bucket: "my-bucket",
    Key: "photo.jpg",
    Body: fileBuffer,
    ContentType: "image/jpeg",
});

console.log(result.ETag); // Output từ docs
```

---

## 🎯 Bước 5: Áp dụng cho nhiều Commands

### 📋 Danh sách Commands phổ biến

#### **S3 Commands:**

| Docs Command           | Helper Function        | Mục đích      |
| ---------------------- | ---------------------- | ------------- |
| `PutObjectCommand`     | `putObject(params)`    | Upload file   |
| `GetObjectCommand`     | `getObject(params)`    | Download file |
| `DeleteObjectCommand`  | `deleteObject(params)` | Xóa file      |
| `ListObjectsV2Command` | `listObjects(params)`  | List files    |
| `CopyObjectCommand`    | `copyObject(params)`   | Copy file     |
| `HeadObjectCommand`    | `headObject(params)`   | Get metadata  |

#### **DynamoDB Commands:**

| Docs Command    | Helper Function  | Mục đích    |
| --------------- | ---------------- | ----------- |
| `PutCommand`    | `put(params)`    | Thêm item   |
| `GetCommand`    | `get(params)`    | Lấy item    |
| `ScanCommand`   | `scan(params)`   | Scan table  |
| `QueryCommand`  | `query(params)`  | Query items |
| `UpdateCommand` | `update(params)` | Update item |
| `DeleteCommand` | `delete(params)` | Xóa item    |

---

## 💡 Bước 6: Kỹ Thuật "Reverse Engineering" từ Code Cũ

### 🔄 Nếu bạn có code AWS SDK v2:

```javascript
// ===== CODE CŨ (AWS SDK v2) =====
const AWS = require("aws-sdk");
const s3 = new AWS.S3();

// Method: putObject
await s3
    .putObject({
        Bucket: "my-bucket",
        Key: "file.txt",
        Body: buffer,
    })
    .promise();
```

### 🔍 Tìm Command tương ứng trong v3:

1. **Method name** → **Command name**
    - `putObject` → `PutObjectCommand`
    - `getObject` → `GetObjectCommand`

2. **Chuyển sang v3:**

```javascript
// ===== CODE MỚI (AWS SDK v3) =====
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const s3Client = new S3Client(config);

// Tạo helper
const putObject = async (params) => {
    const command = new PutObjectCommand(params);
    return await s3Client.send(command);
};

// Sử dụng
await putObject({
    Bucket: "my-bucket",
    Key: "file.txt",
    Body: buffer,
});
```

---

## 🎓 Bước 7: Advanced - Upload với @aws-sdk/lib-storage

### ❓ Tại sao cần `Upload` class?

- `PutObjectCommand`: Tốt cho file < 5GB
- `Upload` class: Tự động multipart upload cho file lớn

### 📖 Docs không nói rõ → Phải research:

```javascript
// Tìm trong docs: @aws-sdk/lib-storage
// Thấy: Upload class

const { Upload } = require("@aws-sdk/lib-storage");

// Pattern:
const upload = new Upload({
    client: s3Client, // Client đã khởi tạo
    params: {
        // Giống PutObjectCommand params
        Bucket: "...",
        Key: "...",
        Body: "...",
    },
});

const result = await upload.done();
```

### ✍️ Viết helper:

```javascript
const s3Helper = {
    uploadFile: async (params) => {
        const upload = new Upload({
            client: s3Client,
            params: params,
        });
        return await upload.done();
    },
};
```

---

## 🧪 Bước 8: Testing để Confirm Logic

### 🔬 Cách test helper:

```javascript
// test-helper.js
const { s3Helper } = require("./utils/aws-helper");

(async () => {
    try {
        // Test upload
        const result = await s3Helper.uploadFile({
            Bucket: process.env.BUCKET_NAME,
            Key: "test.txt",
            Body: Buffer.from("Hello AWS SDK v3!"),
            ContentType: "text/plain",
        });

        console.log("✅ Upload success:", result.Location);
    } catch (error) {
        console.error("❌ Error:", error.message);
    }
})();
```

---

## 📚 Bước 9: Nguồn Học Thêm

### 🔗 Resources hữu ích:

1. **Official Docs**: https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/
2. **Migration Guide**: https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/migrating-to-v3.html
3. **GitHub Examples**: https://github.com/awsdocs/aws-doc-sdk-examples/tree/main/javascriptv3
4. **Code samples trong docs** (click vào từng Command)

### 💡 Tips:

- ✅ Đọc **Input/Output interfaces** để biết params và response
- ✅ Xem **examples** trong docs của từng Command
- ✅ Search GitHub: `"@aws-sdk/client-s3" example`
- ✅ Xem migration guide để hiểu v2 → v3

---

## 🎯 Tổng Kết: Quy Trình Viết Helper

```
1. Xác định action cần làm (upload, get, delete...)
   ↓
2. Tìm Command tương ứng trong docs
   ↓
3. Xem Input/Output interfaces
   ↓
4. Apply pattern: new Command(params) → client.send(command)
   ↓
5. Wrap thành helper function
   ↓
6. Test và confirm
   ↓
7. Document và export
```

---

## ✨ Ví Dụ Hoàn Chỉnh: Tự Viết DynamoDB Helper

### 📖 Từ Docs:

```
Class: ScanCommand
Input: ScanCommandInput {
  TableName: string,
  Limit?: number,
  FilterExpression?: string,
  ...
}
Output: ScanCommandOutput {
  Items?: Record<string, any>[],
  Count?: number,
  ...
}
```

### ✍️ Viết Helper:

```javascript
// 1. Import
const { ScanCommand } = require("@aws-sdk/lib-dynamodb");

// 2. Viết helper
const dynamoHelper = {
    scan: async (params) => {
        // Tạo command từ docs
        const command = new ScanCommand(params);

        // Send qua client
        const result = await dynamodb.send(command);

        // Return theo docs
        return result;
    },
};

// 3. Sử dụng
const result = await dynamoHelper.scan({
    TableName: "Subjects",
    Limit: 10,
});

console.log(result.Items); // Array của items
console.log(result.Count); // Số lượng items
```

---

## 🚀 Kết Luận

**Tư duy cốt lõi:**

1. ✅ Hiểu **Pattern**: `new Command(params)` → `client.send(command)`
2. ✅ Đọc **Docs** để biết Command name và params
3. ✅ **Wrap** thành helper function với async/await
4. ✅ **Test** để confirm logic đúng

**Không cần docs có sẵn helper** - bạn tự tạo dựa trên pattern chuẩn của AWS SDK v3! 🎉

---

## 📝 Bài Tập Thực Hành

Thử tự viết helper cho:

1. `DeleteObjectCommand` → `deleteObject(params)`
2. `ListObjectsV2Command` → `listObjects(params)`
3. `QueryCommand` (DynamoDB) → `query(params)`

Success là khi bạn có thể tự viết helper mà không cần nhìn file helper.js! 💪
