-- Innovate Score belongs to shopper members only. Seller Score is calculated
-- from the seller's active product publishing and likes in the last 30 days.
UPDATE users
SET innovate_score = 0
WHERE account_type <> 'buyer'
   OR EXISTS (SELECT 1 FROM seller_members sm WHERE sm.user_id = users.id AND sm.role = 'owner' AND sm.status = 'active')
   OR EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = users.id AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL);

UPDATE users
SET innovate_score =
  2 * (SELECT COUNT(*) FROM community_post_likes l
       JOIN community_posts p ON p.id = l.post_id
       WHERE p.author_user_id = users.id)
  + 2 * (SELECT COUNT(*) FROM community_post_reposts r
         WHERE r.user_id = users.id)
  + (SELECT COUNT(*) FROM community_post_reposts r
     JOIN community_posts p ON p.id = r.post_id
     WHERE p.author_user_id = users.id)
WHERE account_type = 'buyer'
  AND NOT EXISTS (SELECT 1 FROM seller_members sm WHERE sm.user_id = users.id AND sm.role = 'owner' AND sm.status = 'active')
  AND NOT EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = users.id AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL);

DROP TRIGGER IF EXISTS community_like_score_insert;
DROP TRIGGER IF EXISTS community_like_score_delete;
DROP TRIGGER IF EXISTS community_repost_score_insert;
DROP TRIGGER IF EXISTS community_repost_score_delete;

CREATE TRIGGER community_like_score_insert
AFTER INSERT ON community_post_likes
BEGIN
  UPDATE users
  SET innovate_score = innovate_score + 2
  WHERE id = (SELECT author_user_id FROM community_posts WHERE id = NEW.post_id)
    AND account_type = 'buyer'
    AND NOT EXISTS (SELECT 1 FROM seller_members sm WHERE sm.user_id = users.id AND sm.role = 'owner' AND sm.status = 'active')
    AND NOT EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = users.id AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL)
    AND id <> NEW.user_id;
END;

CREATE TRIGGER community_like_score_delete
AFTER DELETE ON community_post_likes
BEGIN
  UPDATE users
  SET innovate_score = MAX(0, innovate_score - 2)
  WHERE id = (SELECT author_user_id FROM community_posts WHERE id = OLD.post_id)
    AND account_type = 'buyer'
    AND NOT EXISTS (SELECT 1 FROM seller_members sm WHERE sm.user_id = users.id AND sm.role = 'owner' AND sm.status = 'active')
    AND NOT EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = users.id AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL)
    AND id <> OLD.user_id;
END;

CREATE TRIGGER community_repost_score_insert
AFTER INSERT ON community_post_reposts
BEGIN
  UPDATE users SET innovate_score = innovate_score + 2
  WHERE id = NEW.user_id
    AND account_type = 'buyer'
    AND NOT EXISTS (SELECT 1 FROM seller_members sm WHERE sm.user_id = users.id AND sm.role = 'owner' AND sm.status = 'active')
    AND NOT EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = users.id AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL)
    AND id <> (SELECT author_user_id FROM community_posts WHERE id = NEW.post_id);
  UPDATE users SET innovate_score = innovate_score + 1
  WHERE id = (SELECT author_user_id FROM community_posts WHERE id = NEW.post_id)
    AND account_type = 'buyer'
    AND NOT EXISTS (SELECT 1 FROM seller_members sm WHERE sm.user_id = users.id AND sm.role = 'owner' AND sm.status = 'active')
    AND NOT EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = users.id AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL)
    AND id <> NEW.user_id;
END;

CREATE TRIGGER community_repost_score_delete
AFTER DELETE ON community_post_reposts
BEGIN
  UPDATE users SET innovate_score = MAX(0, innovate_score - 2)
  WHERE id = OLD.user_id
    AND account_type = 'buyer'
    AND NOT EXISTS (SELECT 1 FROM seller_members sm WHERE sm.user_id = users.id AND sm.role = 'owner' AND sm.status = 'active')
    AND NOT EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = users.id AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL)
    AND id <> (SELECT author_user_id FROM community_posts WHERE id = OLD.post_id);
  UPDATE users SET innovate_score = MAX(0, innovate_score - 1)
  WHERE id = (SELECT author_user_id FROM community_posts WHERE id = OLD.post_id)
    AND account_type = 'buyer'
    AND NOT EXISTS (SELECT 1 FROM seller_members sm WHERE sm.user_id = users.id AND sm.role = 'owner' AND sm.status = 'active')
    AND NOT EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = users.id AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL)
    AND id <> OLD.user_id;
END;
