ALTER TABLE sellers ADD COLUMN delivery_radius_km INTEGER NOT NULL DEFAULT 0
  CHECK (delivery_radius_km BETWEEN 0 AND 30);
ALTER TABLE sellers ADD COLUMN delivery_over_30 INTEGER NOT NULL DEFAULT 0
  CHECK (delivery_over_30 IN (0, 1) AND (delivery_over_30 = 0 OR delivery_radius_km = 30));
ALTER TABLE users ADD COLUMN innovate_score INTEGER NOT NULL DEFAULT 0
  CHECK (innovate_score >= 0);

UPDATE users
SET innovate_score =
  2 * (SELECT COUNT(*) FROM community_post_likes l
       JOIN community_posts p ON p.id = l.post_id
       WHERE p.author_user_id = users.id)
  + 2 * (SELECT COUNT(*) FROM community_post_reposts r WHERE r.user_id = users.id)
  + (SELECT COUNT(*) FROM community_post_reposts r
       JOIN community_posts p ON p.id = r.post_id
       WHERE p.author_user_id = users.id);

CREATE TRIGGER community_like_score_insert
AFTER INSERT ON community_post_likes
BEGIN
  UPDATE users
  SET innovate_score = innovate_score + 2
  WHERE id = (SELECT author_user_id FROM community_posts WHERE id = NEW.post_id)
    AND id <> NEW.user_id;
END;

CREATE TRIGGER community_like_score_delete
AFTER DELETE ON community_post_likes
BEGIN
  UPDATE users
  SET innovate_score = MAX(0, innovate_score - 2)
  WHERE id = (SELECT author_user_id FROM community_posts WHERE id = OLD.post_id)
    AND id <> OLD.user_id;
END;

CREATE TRIGGER community_repost_score_insert
AFTER INSERT ON community_post_reposts
BEGIN
  UPDATE users SET innovate_score = innovate_score + 2
  WHERE id = NEW.user_id
    AND id <> (SELECT author_user_id FROM community_posts WHERE id = NEW.post_id);
  UPDATE users SET innovate_score = innovate_score + 1
  WHERE id = (SELECT author_user_id FROM community_posts WHERE id = NEW.post_id)
    AND id <> NEW.user_id;
END;

CREATE TRIGGER community_repost_score_delete
AFTER DELETE ON community_post_reposts
BEGIN
  UPDATE users SET innovate_score = MAX(0, innovate_score - 2)
  WHERE id = OLD.user_id
    AND id <> (SELECT author_user_id FROM community_posts WHERE id = OLD.post_id);
  UPDATE users SET innovate_score = MAX(0, innovate_score - 1)
  WHERE id = (SELECT author_user_id FROM community_posts WHERE id = OLD.post_id)
    AND id <> OLD.user_id;
END;
