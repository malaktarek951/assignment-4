

const sql = require("mssql/msnodesqlv8");

const config = {
    server: ".\\SQLEXPRESS",
    database: "StoreDB",

    driver: "ODBC Driver 18 for SQL Server",

    options: {
        trustedConnection: true,
        trustServerCertificate: true,
        encrypt: false
    }
};

async function connectDB() {
    try {
        await sql.connect(config);
        console.log("Connected to SQL Server successfully!");
        return true;

    } catch (err) {
        console.log("Database connection error:", err);
        return false;
    }
}

module.exports = { sql, connectDB };
