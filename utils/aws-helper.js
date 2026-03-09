// Export S3 và DynamoDB để sử dụng trong các file khác
const {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
    DeleteObjectCommand,
} = require("@aws-sdk/client-s3");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const {
    DynamoDBDocumentClient,
    PutCommand,
    GetCommand,
    ScanCommand,
    QueryCommand,
    UpdateCommand,
    DeleteCommand,
} = require("@aws-sdk/lib-dynamodb");
const { Upload } = require("@aws-sdk/lib-storage");
require("dotenv").config();

// Cấu hình credentials cho AWS
const awsConfig = {
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
};

// ========== S3 CLIENT ==========
// Khởi tạo S3 Client với cấu hình
const s3Client = new S3Client(awsConfig);

// ========== DYNAMODB CLIENT ==========
// DynamoDBClient: Low-level client, làm việc với DynamoDB native types {S: "string", N: "123"}
const dynamoDBClient = new DynamoDBClient(awsConfig);

// DynamoDBDocumentClient: High-level client, làm việc với JavaScript native types {id: "123", name: "Test"}
// Tự động convert giữa JS và DynamoDB format → Dễ dùng hơn nhiều!
const dynamodb = DynamoDBDocumentClient.from(dynamoDBClient);

// ========== WRAPPER CHO CODE CŨ (AWS SDK v2 style) ==========
// Wrapper cho S3 để tương thích với code cũ sử dụng .upload().promise()
// const s3 = {
//     upload: (params) => {
//         const upload = new Upload({
//             client: s3Client,
//             params: params,
//         });

//         return {
//             promise: () => upload.done(),
//         };
//     },
// };

// ========== PHƯƠNG PHÁP MỚI (AWS SDK v3 style) - Khuyên dùng ==========
/**
 * S3 Helper Functions - AWS SDK v3 Native Style
 * Sử dụng async/await trực tiếp với commands
 */
const s3Helper = {
    // Upload file lên S3
    uploadFile: async (params) => {
        const upload = new Upload({
            client: s3Client,
            params: params,
        });
        return await upload.done();
    },

    // Hoặc dùng PutObjectCommand cho file nhỏ
    putObject: async (params) => {
        const command = new PutObjectCommand(params);
        return await s3Client.send(command);
    },

    // Lấy file từ S3
    getObject: async (params) => {
        const command = new GetObjectCommand(params);
        return await s3Client.send(command);
    },

    // Xóa file từ S3
    deleteObject: async (params) => {
        const command = new DeleteObjectCommand(params);
        return await s3Client.send(command);
    },
};

/**
 * DynamoDB Helper Functions - AWS SDK v3 Native Style
 * Sử dụng DocumentClient với commands
 */
const dynamoHelper = {
    // Thêm item vào table
    put: async (params) => {
        const command = new PutCommand(params);
        return await dynamodb.send(command);
    },

    // Lấy item từ table
    get: async (params) => {
        const command = new GetCommand(params);
        return await dynamodb.send(command);
    },

    // Scan toàn bộ table
    scan: async (params) => {
        const command = new ScanCommand(params);
        return await dynamodb.send(command);
    },

    // Query items
    query: async (params) => {
        const command = new QueryCommand(params);
        return await dynamodb.send(command);
    },

    // Update item
    update: async (params) => {
        const command = new UpdateCommand(params);
        return await dynamodb.send(command);
    },

    // Delete item
    delete: async (params) => {
        const command = new DeleteCommand(params);
        return await dynamodb.send(command);
    },
};

// Export các client và helper để sử dụng trong các file khác
module.exports = {
    dynamodb,

    // Client gốc (nếu cần sử dụng command trực tiếp)
    s3Client,
    dynamoDBClient,

    // Helper mới (AWS SDK v3 style) - Khuyên dùng cho code mới
    s3Helper,
    dynamoHelper,
};
