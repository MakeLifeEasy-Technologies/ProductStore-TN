ALTER TABLE categories ADD COLUMN name_ta TEXT NOT NULL DEFAULT '';

UPDATE categories SET name_ta = 'உணவு மற்றும் மளிகை' WHERE code = 'food';
UPDATE categories SET name_ta = 'ஆடை மற்றும் நெசவு' WHERE code = 'textiles';
UPDATE categories SET name_ta = 'வீடு மற்றும் அன்றாடம்' WHERE code = 'home';
UPDATE categories SET name_ta = 'புதிய பொருட்கள்' WHERE code = 'fresh';
UPDATE categories SET name_ta = 'இருசக்கர வாகனம்' WHERE code = 'bike';
UPDATE categories SET name_ta = 'அழகு மற்றும் பராமரிப்பு' WHERE code = 'beauty';
UPDATE categories SET name_ta = 'சுவர் அலங்காரம்' WHERE code = 'wall-art';
UPDATE categories SET name_ta = 'ரசிகர் கலை' WHERE code = 'fan-art';
