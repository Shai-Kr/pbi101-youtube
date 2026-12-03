-- Run in the app's SQL database (Fabric: open the database item, New Query).
-- The targets that people saved in the app.
SELECT region, [year], target, owner_email
FROM dbo.RevenueTargets
ORDER BY region;
