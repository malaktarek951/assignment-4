
const express = require("express");
const { sql, connectDB } = require("./db");

const app = express();
app.use(express.json());


// ========================================
// 1. HOME
// ========================================

app.get("/", (req, res) => {
    res.send("Retail Store API is working!");
});


// ========================================
// 2. PRODUCTS CRUD
// ========================================

// CREATE PRODUCT
app.post("/products", async (req, res) => {
    try {
        const { ProductName, Price, StockQuantity, SupplierID } = req.body;

        if (!ProductName || Price == null || StockQuantity == null || SupplierID == null) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const result = await sql.query`
            INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID)
            OUTPUT INSERTED.*
            VALUES (${ProductName}, ${Price}, ${StockQuantity}, ${SupplierID})
        `;

        res.status(201).json(result.recordset[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// GET ALL PRODUCTS
app.get("/products", async (req, res) => {
    try {
        const result = await sql.query`
            SELECT * FROM Products
        `;
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// GET PRODUCT BY ID
app.get("/products/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        const result = await sql.query`
            SELECT * FROM Products WHERE ProductID = ${id}
        `;

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json(result.recordset[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// UPDATE PRODUCT
app.put("/products/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { ProductName, Price, StockQuantity, SupplierID } = req.body;

        const result = await sql.query`
            UPDATE Products
            SET ProductName = ${ProductName},
                Price = ${Price},
                StockQuantity = ${StockQuantity},
                SupplierID = ${SupplierID}
            OUTPUT INSERTED.*
            WHERE ProductID = ${id}
        `;

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json(result.recordset[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// DELETE PRODUCT
app.delete("/products/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        const result = await sql.query`
            DELETE FROM Products
            OUTPUT DELETED.*
            WHERE ProductID = ${id}
        `;

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json({ message: "Product deleted successfully" });
    } catch (err) {
        res.status(409).json({
            message: "Cannot delete product. It may have related sales.",
            error: err.message
        });
    }
});


// ========================================
// 3. SUPPLIERS CRUD
// ========================================

// CREATE SUPPLIER
app.post("/suppliers", async (req, res) => {
    try {
        const { SupplierName, ContactNumber } = req.body;

        const result = await sql.query`
            INSERT INTO Suppliers (SupplierName, ContactNumber)
            OUTPUT INSERTED.*
            VALUES (${SupplierName}, ${ContactNumber})
        `;

        res.status(201).json(result.recordset[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// GET ALL SUPPLIERS
app.get("/suppliers", async (req, res) => {
    try {
        const result = await sql.query`
            SELECT * FROM Suppliers
        `;
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// UPDATE SUPPLIER
app.put("/suppliers/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { SupplierName, ContactNumber } = req.body;

        const result = await sql.query`
            UPDATE Suppliers
            SET SupplierName = ${SupplierName},
                ContactNumber = ${ContactNumber}
            OUTPUT INSERTED.*
            WHERE SupplierID = ${id}
        `;

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: "Supplier not found" });
        }

        res.json(result.recordset[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// DELETE SUPPLIER
app.delete("/suppliers/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        const result = await sql.query`
            DELETE FROM Suppliers
            OUTPUT DELETED.*
            WHERE SupplierID = ${id}
        `;

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: "Supplier not found" });
        }

        res.json({ message: "Supplier deleted successfully" });
    } catch (err) {
        res.status(409).json({
            message: "Cannot delete supplier because it has related products.",
            error: err.message
        });
    }
});


// ========================================
// 4. SALES APIs
// ========================================

// RECORD SALE
app.post("/sales", async (req, res) => {
    try {
        const { ProductID, QuantitySold, SaleDate } = req.body;

        if (ProductID == null || QuantitySold == null || !SaleDate) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const result = await sql.query`
            INSERT INTO Sales (ProductID, QuantitySold, SaleDate)
            OUTPUT INSERTED.*
            VALUES (${ProductID}, ${QuantitySold}, ${SaleDate})
        `;

        res.status(201).json(result.recordset[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// GET ALL SALES
app.get("/sales", async (req, res) => {
    try {
        const result = await sql.query`
            SELECT * FROM Sales
        `;
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// GET SALES BY PRODUCT ID
app.get("/sales/product/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        const result = await sql.query`
            SELECT * FROM Sales WHERE ProductID = ${id}
        `;

        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// ========================================
// 5. DATABASE MODIFICATIONS
// ========================================

// ADD CATEGORY COLUMN
app.post("/admin/products/add-category", async (req, res) => {
    try {
        await sql.query`
            IF COL_LENGTH('dbo.Products', 'Category') IS NULL
            BEGIN
                ALTER TABLE dbo.Products ADD Category NVARCHAR(50)
            END
        `;

        res.json({ message: "Category column added successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// REMOVE CATEGORY COLUMN
app.delete("/admin/products/remove-category", async (req, res) => {
    try {
        await sql.query`
            IF COL_LENGTH('dbo.Products', 'Category') IS NOT NULL
            BEGIN
                ALTER TABLE dbo.Products DROP COLUMN Category
            END
        `;

        res.json({ message: "Category column removed successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// CHANGE CONTACT NUMBER TO NVARCHAR(15)
app.put("/admin/suppliers/contact-number", async (req, res) => {
    try {
        await sql.query`
            ALTER TABLE dbo.Suppliers
            ALTER COLUMN ContactNumber NVARCHAR(15)
        `;

        res.json({ message: "ContactNumber changed to NVARCHAR(15)" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// MAKE PRODUCT NAME NOT NULL
app.put("/admin/products/product-name-not-null", async (req, res) => {
    try {
        const check = await sql.query`
            SELECT COUNT(*) AS NullCount
            FROM Products
            WHERE ProductName IS NULL
        `;

        if (check.recordset[0].NullCount > 0) {
            return res.status(400).json({
                message: "Some products have NULL names. Update them first."
            });
        }

        await sql.query`
            ALTER TABLE dbo.Products
            ALTER COLUMN ProductName NVARCHAR(100) NOT NULL
        `;

        res.json({ message: "ProductName is now NOT NULL" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// ========================================
// 6. INSERT ASSIGNMENT DATA
// FRESHFOODS + MILK + BREAD + EGGS + SALE
// ========================================

app.post("/admin/seed-assignment-data", async (req, res) => {
    const transaction = new sql.Transaction();

    try {
        await transaction.begin();

        // Each query gets a NEW Request object.
        // This prevents duplicate param1 errors.

        // Find FreshFoods
        let result = await new sql.Request(transaction).query`
            SELECT SupplierID
            FROM Suppliers
            WHERE SupplierName = 'FreshFoods'
        `;

        let supplierID;

        if (result.recordset.length === 0) {
            result = await new sql.Request(transaction).query`
                INSERT INTO Suppliers (SupplierName, ContactNumber)
                OUTPUT INSERTED.SupplierID
                VALUES ('FreshFoods', '01001234567')
            `;
        }

        supplierID = result.recordset[0].SupplierID;

        // Insert Milk if missing
        result = await new sql.Request(transaction).query`
            SELECT ProductID FROM Products WHERE ProductName = 'Milk'
        `;

        if (result.recordset.length === 0) {
            await new sql.Request(transaction).query`
                INSERT INTO Products
                (ProductName, Price, StockQuantity, SupplierID)
                VALUES ('Milk', 15.00, 50, ${supplierID})
            `;
        }

        // Insert Bread if missing
        result = await new sql.Request(transaction).query`
            SELECT ProductID FROM Products WHERE ProductName = 'Bread'
        `;

        if (result.recordset.length === 0) {
            await new sql.Request(transaction).query`
                INSERT INTO Products
                (ProductName, Price, StockQuantity, SupplierID)
                VALUES ('Bread', 10.00, 30, ${supplierID})
            `;
        }

        // Insert Eggs if missing
        result = await new sql.Request(transaction).query`
            SELECT ProductID FROM Products WHERE ProductName = 'Eggs'
        `;

        if (result.recordset.length === 0) {
            await new sql.Request(transaction).query`
                INSERT INTO Products
                (ProductName, Price, StockQuantity, SupplierID)
                VALUES ('Eggs', 20.00, 40, ${supplierID})
            `;
        }

        // Get Milk ID
        result = await new sql.Request(transaction).query`
            SELECT ProductID FROM Products WHERE ProductName = 'Milk'
        `;

        const milkID = result.recordset[0].ProductID;

        // Check if required sale already exists
        result = await new sql.Request(transaction).query`
            SELECT SaleID FROM Sales
            WHERE ProductID = ${milkID}
            AND QuantitySold = 2
            AND SaleDate = '2025-05-20'
        `;

        if (result.recordset.length === 0) {
            await new sql.Request(transaction).query`
                INSERT INTO Sales (ProductID, QuantitySold, SaleDate)
                VALUES (${milkID}, 2, '2025-05-20')
            `;
        }

        await transaction.commit();

        res.json({
            message: "FreshFoods, products and Milk sale inserted successfully"
        });

    } catch (err) {
        try {
            await transaction.rollback();
        } catch (rollbackError) {
            // Transaction may already be rolled back.
        }

        res.status(500).json({ error: err.message });
    }
});


// ========================================
// 7. UPDATE BREAD PRICE TO 25
// ========================================

app.put("/admin/products/bread-price", async (req, res) => {
    try {
        const result = await sql.query`
            UPDATE Products
            SET Price = 25.00
            OUTPUT INSERTED.*
            WHERE ProductName = 'Bread'
        `;

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: "Bread not found" });
        }

        res.json({
            message: "Bread price updated to 25.00",
            products: result.recordset
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// ========================================
// 8. DELETE EGGS
// ========================================

app.delete("/admin/products/eggs", async (req, res) => {
    try {
        const result = await sql.query`
            DELETE FROM Products
            OUTPUT DELETED.*
            WHERE ProductName = 'Eggs'
            AND NOT EXISTS (
                SELECT 1
                FROM Sales
                WHERE Sales.ProductID = Products.ProductID
            )
        `;

        if (result.recordset.length === 0) {
            return res.status(409).json({
                message: "Eggs not found or has related sales"
            });
        }

        res.json({ message: "Eggs deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// ========================================
// 9. TOTAL QUANTITY SOLD FOR EACH PRODUCT
// ========================================

app.get("/reports/total-quantity-sold", async (req, res) => {
    try {
        const result = await sql.query`
            SELECT
                Products.ProductID,
                Products.ProductName,
                COALESCE(SUM(Sales.QuantitySold), 0) AS TotalQuantitySold
            FROM Products
            LEFT JOIN Sales
                ON Products.ProductID = Sales.ProductID
            GROUP BY Products.ProductID, Products.ProductName
        `;

        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// ========================================
// 10. PRODUCT WITH HIGHEST STOCK
// ========================================

app.get("/reports/highest-stock", async (req, res) => {
    try {
        const result = await sql.query`
            SELECT TOP 1 *
            FROM Products
            ORDER BY StockQuantity DESC
        `;

        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// ========================================
// 11. SUPPLIERS STARTING WITH F
// ========================================

app.get("/reports/suppliers-starting-with-f", async (req, res) => {
    try {
        const result = await sql.query`
            SELECT *
            FROM Suppliers
            WHERE SupplierName LIKE 'F%'
        `;

        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// ========================================
// 12. PRODUCTS THAT HAVE NEVER BEEN SOLD
// ========================================

app.get("/reports/products-never-sold", async (req, res) => {
    try {
        const result = await sql.query`
            SELECT Products.*
            FROM Products
            LEFT JOIN Sales
                ON Products.ProductID = Sales.ProductID
            WHERE Sales.SaleID IS NULL
        `;

        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// ========================================
// 13. SALES DETAILS USING JOIN
// ========================================

app.get("/reports/sales-details", async (req, res) => {
    try {
        const result = await sql.query`
            SELECT
                Products.ProductName,
                Sales.QuantitySold,
                Sales.SaleDate
            FROM Sales
            INNER JOIN Products
                ON Sales.ProductID = Products.ProductID
        `;

        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// ========================================
// START SERVER
// ========================================

const PORT = 3000;

async function startServer() {
    const connected = await connectDB();

    if (!connected) {
        console.log("Database connection failed.");
        return;
    }

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

startServer();
