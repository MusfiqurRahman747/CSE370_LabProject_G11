USE fixbee;

ALTER TABLE reviews ADD CONSTRAINT uq_reviews_support UNIQUE (support_id);
