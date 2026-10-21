-- Reserve inventory as each order item is written. D1 batch execution is
-- transactional, so an out-of-stock trigger aborts the order and rolls back
-- every reservation in the batch.
CREATE TRIGGER IF NOT EXISTS reserve_inventory_for_order_item
BEFORE INSERT ON order_items
BEGIN
  SELECT CASE
    WHEN NOT EXISTS (
      SELECT 1 FROM product_variants
      WHERE id = NEW.variant_id AND is_active = 1 AND available_quantity >= NEW.quantity
    ) THEN RAISE(ABORT, 'insufficient stock')
  END;
END;

CREATE TRIGGER IF NOT EXISTS decrement_inventory_for_order_item
AFTER INSERT ON order_items
BEGIN
  UPDATE product_variants
  SET available_quantity = available_quantity - NEW.quantity
  WHERE id = NEW.variant_id;
END;

CREATE TRIGGER IF NOT EXISTS restore_inventory_for_cancelled_order
AFTER UPDATE OF status ON orders
WHEN OLD.status = 'placed' AND NEW.status = 'cancelled'
BEGIN
  UPDATE product_variants
  SET available_quantity = available_quantity + (
    SELECT oi.quantity FROM order_items oi
    WHERE oi.order_id = NEW.id AND oi.variant_id = product_variants.id
  )
  WHERE id IN (SELECT variant_id FROM order_items WHERE order_id = NEW.id);
END;
