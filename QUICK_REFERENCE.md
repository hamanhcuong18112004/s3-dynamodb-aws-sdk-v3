# ⚡ AWS SDK v3 - Quick Reference

## 📦 Installation

```bash
npm install @aws-sdk/client-s3 @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb @aws-sdk/lib-storage
```

---

## 🔧 Setup (aws-helper.js)

```javascript
const { S3Client } = require("@aws-sdk/client-s3");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient } = require("@aws-sdk/lib-dynamodb");
const { Upload } = require("@aws-sdk/lib-storage");

const awsConfig = {
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
};

const s3Client = new S3Client(awsConfig);
const dynamoDBClient = new DynamoDBClient(awsConfig);
const dynamodb = DynamoDBDocumentClient.from(dynamoDBClient);
```

---

## 📤 S3 Upload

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

// Usage
const result = await s3Helper.uploadFile({
    Bucket: "my-bucket",
    Key: "file.jpg",
    Body: buffer,
    ContentType: "image/jpeg",
});
```

---

## 📊 DynamoDB Operations

### Create (PUT)

```javascript
const { PutCommand } = require("@aws-sdk/lib-dynamodb");
const command = new PutCommand({
    TableName: "Subjects",
    Item: { id: "123", name: "Math" },
});
await dynamodb.send(command);
```

### Read All (SCAN)

```javascript
const { ScanCommand } = require("@aws-sdk/lib-dynamodb");
const command = new ScanCommand({
    TableName: "Subjects",
});
const result = await dynamodb.send(command);
console.log(result.Items);
```

### Read One (GET)

```javascript
const { GetCommand } = require("@aws-sdk/lib-dynamodb");
const command = new GetCommand({
    TableName: "Subjects",
    Key: { id: "123" },
});
const result = await dynamodb.send(command);
console.log(result.Item);
```

### Query

```javascript
const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
const command = new QueryCommand({
    TableName: "Subjects",
    KeyConditionExpression: "id = :id",
    ExpressionAttributeValues: { ":id": "123" },
});
const result = await dynamodb.send(command);
console.log(result.Items);
```

### Update

```javascript
const { UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const command = new UpdateCommand({
    TableName: "Subjects",
    Key: { id: "123" },
    UpdateExpression: "set #name = :name",
    ExpressionAttributeNames: { "#name": "name" },
    ExpressionAttributeValues: { ":name": "New Name" },
    ReturnValues: "ALL_NEW",
});
const result = await dynamodb.send(command);
console.log(result.Attributes);
```

### Delete

```javascript
const { DeleteCommand } = require("@aws-sdk/lib-dynamodb");
const command = new DeleteCommand({
    TableName: "Subjects",
    Key: { id: "123" },
});
await dynamodb.send(command);
```

---

## 🎯 Pattern

```javascript
// 1. Import Command
const { XxxCommand } = require("@aws-sdk/...");

// 2. Create Command
const command = new XxxCommand(params);

// 3. Send Command
const result = await client.send(command);
```

---

## 🔄 Migration v2 → v3

### S3

```javascript
// v2
const data = await s3.upload(params).promise();

// v3
const data = await s3Helper.uploadFile(params);
```

### DynamoDB

```javascript
// v2
await dynamodb.put(params).promise();

// v3
const { PutCommand } = require("@aws-sdk/lib-dynamodb");
await dynamodb.send(new PutCommand(params));
```

---

## 📋 Common Commands

### S3

- `PutObjectCommand` - Upload file
- `GetObjectCommand` - Download file
- `DeleteObjectCommand` - Delete file
- `ListObjectsV2Command` - List files
- `CopyObjectCommand` - Copy file
- `HeadObjectCommand` - Get metadata

### DynamoDB

- `PutCommand` - Create/Update item
- `GetCommand` - Get item
- `ScanCommand` - Get all items
- `QueryCommand` - Query items
- `UpdateCommand` - Update item
- `DeleteCommand` - Delete item
- `BatchWriteCommand` - Batch write
- `BatchGetCommand` - Batch get

---

## ⚠️ Key Differences v2 vs v3

| Feature | v2                   | v3                        |
| ------- | -------------------- | ------------------------- |
| Promise | `.promise()`         | Native async/await        |
| Import  | `require('aws-sdk')` | `require('@aws-sdk/...')` |
| Size    | 54MB                 | 3-5MB (tree-shaking)      |
| Client  | New per request      | Reusable                  |

---

## 🔗 Docs

- Main: https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/
- Migration: https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/migrating-to-v3.html
