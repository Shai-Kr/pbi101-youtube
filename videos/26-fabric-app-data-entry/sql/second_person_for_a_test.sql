-- ONLY FOR A TEST. My demo tenant has one user, so I needed one row that is not mine.
-- In real work, rows come from the app, and you test with a real second account.
INSERT INTO dbo.RevenueTargets (id, slot, year, region, target, owner_id, owner_email)
VALUES (NEWID(), '2026|Asia Pacific', 2026, 'Asia Pacific', 1800000, 'dana-test-user', 'dana@aurora.example');
