ALTER TABLE orders ADD COLUMN address_name_encrypted TEXT;
ALTER TABLE orders ADD COLUMN address_phone_encrypted TEXT;
ALTER TABLE orders ADD COLUMN address_line_encrypted TEXT;
ALTER TABLE orders ADD COLUMN address_district_encrypted TEXT;
ALTER TABLE orders ADD COLUMN address_postal_code_encrypted TEXT;
ALTER TABLE seller_applications ADD COLUMN business_address_encrypted TEXT;
