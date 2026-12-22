-- Internal console accounts (App 2). Roles: admin > editor (read-write) > viewer (read-only).
INSERT INTO users (username, email, password_hash, role, full_name) VALUES
  ('admin',  'admin@pigeonmail.test',  'f865b53623b121fd34ee5426c792e5c33af8c227', 'admin',  'Priya Admin'),
  ('editor', 'editor@pigeonmail.test', 'ef2ea8f0684b26279444be0cfc7ac395cc75df89', 'editor', 'Ed Editor'),
  ('viewer', 'viewer@pigeonmail.test', 'e0e4155ad61ff0817284b318207da75b0846ad5b', 'viewer', 'Val Viewer');
