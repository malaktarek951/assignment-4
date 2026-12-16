
-- Use StoreDB database
USE StoreDB;
GO

-- Create SQL Server Login
CREATE LOGIN store_manager
WITH PASSWORD = 'StoreManager@2026_Strong';
GO

-- Create Database User
CREATE USER store_manager
FOR LOGIN store_manager;
GO

-- Question 14:
-- Grant SELECT, INSERT, UPDATE on all tables

GRANT SELECT, INSERT, UPDATE
ON SCHEMA::dbo
TO store_manager;
GO

-- Question 15:
-- Revoke UPDATE permission

REVOKE UPDATE
ON SCHEMA::dbo
FROM store_manager;
GO

-- Question 16:
-- Grant DELETE only on Sales table

GRANT DELETE
ON OBJECT::dbo.Sales
TO store_manager;
GO

-- Check permissions
SELECT
    USER_NAME(grantee_principal_id) AS UserName,
    permission_name,
    state_desc,
    OBJECT_NAME(major_id) AS ObjectName
FROM sys.database_permissions
WHERE grantee_principal_id = USER_ID('store_manager');
GO
