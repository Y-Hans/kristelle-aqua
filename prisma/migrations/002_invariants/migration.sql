CREATE UNIQUE INDEX one_pending ON "Contract" ("machineId") WHERE status = 'PENDING_RENEWAL';
CREATE UNIQUE INDEX unique_period ON "Contract" ("machineId",start);
CREATE UNIQUE INDEX one_free_year ON "Contract" ("machineId") WHERE "planId"='first-year';
ALTER TABLE "Product" ADD CHECK ((mode='FIXED_PRICE' AND price IS NOT NULL AND price>0) OR (mode='CALL_FOR_QUOTE' AND price IS NULL));
ALTER TABLE "Contract" ADD CHECK (status='PENDING_RENEWAL' OR (start IS NOT NULL AND "end" >= start AND price IS NOT NULL));
