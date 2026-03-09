# ✅ CHECKLIST MIGRATION AWS SDK v2 → v3

## 📦 BƯỚC 1: Packages

```bash
# Xóa v2
npm uninstall aws-sdk

# Cài v3
npm install @aws-sdk/client-s3 @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb @aws-sdk/lib-storage
```

- [ ] Xóa `aws-sdk` khỏi package.json
- [ ] Cài đầy đủ 4 packages v3

---

## 📝 BƯỚC 2: File `utils/aws-helper.js`

### ❌ XÓA BỎ:

```javascript
// XÓA đoạn này
const s3 = {
    upload: (params) => {
        // ...
        return { promise: () => ... };
    }
};
```

### ✅ CHỈ EXPORT:

```javascript
module.exports = {
    s3Client,
    dynamoDBClient,
    dynamodb,
    s3Helper, // ← Dùng cái này cho S3
    dynamoHelper, // ← Dùng cái này cho DynamoDB
};
```

- [ ] Xóa wrapper v2 (`const s3 = { upload: ... }`)
- [ ] Chỉ export: `s3Helper`, `dynamoHelper`

---

## 📝 BƯỚC 3: File `service/file.service.js`

### Thay đổi 2 chỗ:

**1. Import:**

```javascript
// ❌ CŨ
const { s3 } = require("../utils/aws-helper");

// ✅ MỚI
const { s3Helper } = require("../utils/aws-helper");
```

**2. Upload method:**

```javascript
// ❌ CŨ
const data = await s3.upload(uploadParams).promise();

// ✅ MỚI
const data = await s3Helper.uploadFile(uploadParams);
```

- [ ] Import: `s3Helper`
- [ ] Thay: `s3.upload().promise()` → `s3Helper.uploadFile()`

---

## 📝 BƯỚC 4: File `models/subject/index.js`

### Thay đổi:

**Import:**

```javascript
// ❌ CŨ
const { dynamodb } = require("../../utils/aws-helper");

// ✅ MỚI
const { dynamoHelper } = require("../../utils/aws-helper");
```

**Tất cả methods:**

```javascript
// ❌ CŨ
await dynamodb.put(params).promise();
await dynamodb.scan(params).promise();
await dynamodb.query(params).promise();
await dynamodb.update(params).promise();
await dynamodb.delete(params).promise();

// ✅ MỚI
await dynamoHelper.put(params);
await dynamoHelper.scan(params);
await dynamoHelper.query(params);
await dynamoHelper.update(params);
await dynamoHelper.delete(params);
```

- [ ] Import: `dynamoHelper`
- [ ] `createSubject`: Xóa `.promise()`
- [ ] `getSubjects`: Xóa `.promise()`
- [ ] `updateSubject`: Xóa `.promise()`
- [ ] `deleteSubject`: Xóa `.promise()`
- [ ] `getOneSubject`: Xóa `.promise()`

---

## 🔍 BƯỚC 5: Kiểm Tra

### Search toàn bộ project:

```bash
# Tìm .promise() (Windows)
findstr /s /i ".promise()" *.js

# Tìm aws-sdk v2
findstr /s /i "require.*aws-sdk\"" *.js
```

- [ ] KHÔNG còn `.promise()` ở đâu cả
- [ ] KHÔNG còn `require("aws-sdk")`

---

## 🧪 BƯỚC 6: Test

### Test S3:

```javascript
const result = await uploadFile(file);
console.log("✅ Upload OK:", result);
```

### Test DynamoDB:

```javascript
// CREATE
await SubjectModel.createSubject({...});

// READ
await SubjectModel.getSubjects();

// UPDATE
await SubjectModel.updateSubject(id, {...});

// DELETE
await SubjectModel.deleteSubject(id, name);

// GET ONE
await SubjectModel.getOneSubject(id);
```

- [ ] Test upload file
- [ ] Test create subject
- [ ] Test get subjects
- [ ] Test update subject
- [ ] Test delete subject
- [ ] Test get one subject

---

## ✅ HOÀN THÀNH!

Sau khi check hết các ô trên:

- ✅ Không còn code v2
- ✅ 100% AWS SDK v3
- ✅ Không còn `.promise()`
- ✅ Code ngắn gọn hơn
- ✅ Ready to deploy! 🚀

---

## 📖 Tham Khảo Chi Tiết

Xem file: `MIGRATION_GUIDE_V2_TO_V3.md` để biết chi tiết code.
