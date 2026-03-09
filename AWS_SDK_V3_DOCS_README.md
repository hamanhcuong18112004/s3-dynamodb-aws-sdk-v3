# 📚 AWS SDK v3 - Tài Liệu Hướng Dẫn

## 🎯 Mục Đích

Tài liệu này hướng dẫn **migration từ AWS SDK v2 lên v3** và **cách viết helper functions** dựa trên AWS SDK v3 docs.

---

## 📖 Danh Sách Tài Liệu

### 1. 🚀 [MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md)

**Checklist nhanh để migration v2 → v3**

✅ Dành cho: Bắt đầu migration  
✅ Nội dung: Checklist từng bước với checkbox  
✅ Thời gian đọc: 5 phút

**→ ĐỌC FILE NÀY TRƯỚC!**

---

### 2. 📋 [MIGRATION_GUIDE_V2_TO_V3.md](MIGRATION_GUIDE_V2_TO_V3.md)

**Hướng dẫn chi tiết migration AWS SDK v2 → v3**

✅ Dành cho: Hiểu rõ cách migration  
✅ Nội dung:

- Packages cần cài/xóa
- Code từng file cần update
- Pattern mapping v2 → v3
- Testing & troubleshooting

✅ Thời gian đọc: 15-20 phút

**→ ĐỌC FILE NÀY ĐỂ HIỂU CHI TIẾT!**

---

### 3. 🔄 [CODE_COMPARISON_V2_V3.md](CODE_COMPARISON_V2_V3.md)

**So sánh code cũ vs mới side-by-side**

✅ Dành cho: Xem ví dụ cụ thể  
✅ Nội dung:

- Code v2 vs v3 của `file.service.js`
- Code v2 vs v3 của `models/subject/index.js`
- Bảng mapping nhanh

✅ Thời gian đọc: 10 phút

**→ ĐỌC FILE NÀY ĐỂ XEM VÍ DỤ CỤ THỂ!**

---

### 4. 🧠 [HOW_TO_WRITE_HELPER.md](HOW_TO_WRITE_HELPER.md)

**Tư duy viết AWS Helper Functions từ Docs**

✅ Dành cho: Học cách đọc docs và viết helper  
✅ Nội dung:

- Pattern cơ bản của AWS SDK v3
- Cách đọc docs để tìm Commands
- Cách chuyển từ Command → Helper function
- Reverse engineering từ code v2
- Tips & best practices

✅ Thời gian đọc: 20-30 phút

**→ ĐỌC FILE NÀY ĐỂ HỌC CÁCH TỰ VIẾT HELPER!**

---

### 5. 💡 [EXAMPLES_AWS_SDK_V3.md](EXAMPLES_AWS_SDK_V3.md)

**Ví dụ so sánh code AWS SDK v2 vs v3**

✅ Dành cho: Xem ví dụ v2 vs v3  
✅ Nội dung:

- DynamoDBClient vs DynamoDBDocumentClient
- Tại sao cần lib-dynamodb & lib-storage
- Wrapper cũ vs code mới
- S3 và DynamoDB operations

✅ Thời gian đọc: 10 phút

**→ ĐỌC FILE NÀY ĐỂ HIỂU KHÁI NIỆM!**

---

### 6. 📦 [examples/s3-commands-examples.js](examples/s3-commands-examples.js)

**Code examples cho S3 operations**

✅ Dành cho: Copy/paste code S3  
✅ Nội dung:

- PutObjectCommand
- GetObjectCommand
- DeleteObjectCommand
- ListObjectsV2Command
- CopyObjectCommand
- HeadObjectCommand
- Upload class (multipart)
- Pre-signed URLs

✅ Có thể chạy test!

---

### 7. 📦 [examples/dynamodb-commands-examples.js](examples/dynamodb-commands-examples.js)

**Code examples cho DynamoDB operations**

✅ Dành cho: Copy/paste code DynamoDB  
✅ Nội dung:

- PutCommand
- GetCommand
- ScanCommand
- QueryCommand
- UpdateCommand
- DeleteCommand
- BatchWriteCommand
- BatchGetCommand
- Pagination

✅ Có thể chạy test!

---

## 🎓 Lộ Trình Học

### 📍 Nếu bạn muốn MIGRATION ngay:

```
1. MIGRATION_CHECKLIST.md (5 phút)
   ↓
2. MIGRATION_GUIDE_V2_TO_V3.md (15 phút)
   ↓
3. CODE_COMPARISON_V2_V3.md (10 phút)
   ↓
4. Bắt đầu code!
```

### 📍 Nếu bạn muốn HỌC TƯ DUY viết helper:

```
1. HOW_TO_WRITE_HELPER.md (30 phút)
   ↓
2. EXAMPLES_AWS_SDK_V3.md (10 phút)
   ↓
3. examples/s3-commands-examples.js (Thực hành)
   ↓
4. examples/dynamodb-commands-examples.js (Thực hành)
   ↓
5. Tự viết helper mới!
```

---

## 🎯 Quy Trình Migration Nhanh

```
Bước 1: Đọc MIGRATION_CHECKLIST.md
   ↓
Bước 2: Cài packages v3, xóa v2
   ↓
Bước 3: Update utils/aws-helper.js
   ↓
Bước 4: Update service/file.service.js
   ↓
Bước 5: Update models/subject/index.js
   ↓
Bước 6: Search & xóa code v2 còn sót
   ↓
Bước 7: Test toàn bộ
   ↓
Bước 8: Deploy! 🚀
```

---

## 🔑 Key Concepts

### Pattern AWS SDK v3:

```javascript
// 1. Import Command
const { XxxCommand } = require("@aws-sdk/...");

// 2. Tạo command
const command = new XxxCommand(params);

// 3. Send command
const result = await client.send(command);
```

### Quy tắc chuyển v2 → v3:

```javascript
// v2
await service.method(params).promise();

// v3
await helper.method(params);
```

---

## 📊 Mapping Nhanh

| v2                            | v3                       |
| ----------------------------- | ------------------------ |
| `const { s3 }`                | `const { s3Helper }`     |
| `s3.upload().promise()`       | `s3Helper.uploadFile()`  |
| `const { dynamodb }`          | `const { dynamoHelper }` |
| `dynamodb.put().promise()`    | `dynamoHelper.put()`     |
| `dynamodb.scan().promise()`   | `dynamoHelper.scan()`    |
| `dynamodb.query().promise()`  | `dynamoHelper.query()`   |
| `dynamodb.update().promise()` | `dynamoHelper.update()`  |
| `dynamodb.delete().promise()` | `dynamoHelper.delete()`  |

---

## 🔗 Links Hữu Ích

- **AWS SDK v3 Docs**: https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/
- **Migration Guide**: https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/migrating-to-v3.html
- **S3 Client**: https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/s3/
- **DynamoDB DocumentClient**: https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/lib-dynamodb/
- **GitHub Examples**: https://github.com/awsdocs/aws-doc-sdk-examples/tree/main/javascriptv3

---

## ❓ FAQ

### Q: Có cần giữ code v2 không?

**A:** KHÔNG! Sau khi migration xong, xóa hết code v2.

### Q: `.promise()` còn cần thiết không?

**A:** KHÔNG! AWS SDK v3 đã native async/await.

### Q: DynamoDBClient hay DynamoDBDocumentClient?

**A:** Dùng **DynamoDBDocumentClient** vì dễ hơn (JS native types).

### Q: Upload class hay PutObjectCommand?

**A:**

- File < 5GB: Dùng `Upload` class (có multipart)
- File nhỏ: Có thể dùng `PutObjectCommand`

### Q: Làm sao biết Command nào có trong docs?

**A:** Vào docs → Search box → Gõ tên action (VD: "PutObject")

---

## 💡 Tips

### ✅ DO:

- Backup code trước khi migration
- Test từng file một
- Commit sau mỗi thay đổi thành công
- Đọc error message kỹ

### ❌ DON'T:

- Xóa hết code v2 mà chưa test v3
- Giữ cả v2 và v3 trong production
- Dùng `.promise()` trong v3
- Bỏ qua testing

---

## 🎉 Kết Luận

**Sau khi đọc hết tài liệu, bạn sẽ:**

- ✅ Hiểu rõ pattern AWS SDK v3
- ✅ Biết cách đọc docs và viết helper
- ✅ Migration được v2 → v3
- ✅ Tự tin viết code AWS services mới

**Happy Coding! 🚀**

---

## 📞 Hỗ Trợ

Nếu gặp vấn đề, kiểm tra:

1. ✅ Package.json có đúng packages v3?
2. ✅ Đã xóa hết `.promise()` chưa?
3. ✅ Import đúng helper chưa?
4. ✅ AWS credentials còn valid không?
5. ✅ Error message nói gì?

Đọc lại các file docs để tìm giải pháp! 💪
