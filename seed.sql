-- Seed the Admin (Yourself)
INSERT INTO admins (email)
VALUES ('srivastavatushar2005@gmail.com')
ON CONFLICT (email) DO NOTHING;

-- Seed a Leader (for testing)
INSERT INTO leaders (team_name, email, status)
VALUES 
('Team Alpha', 'participant@example.com', 'verified'),
('Team Beta', 'test.leader@nexus.com', 'verified')
ON CONFLICT (email) DO NOTHING;
