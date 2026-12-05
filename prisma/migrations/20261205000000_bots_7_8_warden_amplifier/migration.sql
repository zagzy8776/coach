-- ══════════════════════════════════════════════════════════════════════════════
-- BOT 7 — WARDEN (Catalog truth + price guard)
-- ══════════════════════════════════════════════════════════════════════════════

-- AddColumn to Product
ALTER TABLE "Product" ADD COLUMN "sourceUrl" TEXT UNIQUE;
ALTER TABLE "Product" ADD COLUMN "brand" TEXT NOT NULL DEFAULT 'Coach';
ALTER TABLE "Product" ADD COLUMN "gtin" TEXT;
ALTER TABLE "Product" ADD COLUMN "lastStockCheck" TIMESTAMP(3);
ALTER TABLE "Product" ADD COLUMN "stockCheckFails" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Product" ADD COLUMN "marketPrice" DECIMAL(10,2);
ALTER TABLE "Product" ADD COLUMN "marketPriceAt" TIMESTAMP(3);

-- CreateTable StockCheck
CREATE TABLE "StockCheck" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "status" INTEGER NOT NULL,
    "soldOutMarker" BOOLEAN NOT NULL DEFAULT false,
    "price" DECIMAL(10,2),
    "failCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StockCheck_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "StockCheck_productId_idx" ON "StockCheck"("productId");
CREATE INDEX "StockCheck_createdAt_idx" ON "StockCheck"("createdAt");

ALTER TABLE "StockCheck" ADD CONSTRAINT "StockCheck_productId_fkey" 
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable PriceHistory
CREATE TABLE "PriceHistory" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "sourcePrice" DECIMAL(10,2),
    "driftPct" DECIMAL(5,2),
    "marketPrice" DECIMAL(10,2),
    "marketPriceSrc" TEXT,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PriceHistory_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "PriceHistory_productId_recordedAt_idx" ON "PriceHistory"("productId", "recordedAt");

ALTER TABLE "PriceHistory" ADD CONSTRAINT "PriceHistory_productId_fkey" 
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable BotAlert
CREATE TABLE "BotAlert" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "productId" TEXT,
    "severity" TEXT NOT NULL DEFAULT 'WARN',
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "readByAdmin" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BotAlert_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "BotAlert_productId_idx" ON "BotAlert"("productId");
CREATE INDEX "BotAlert_readByAdmin_createdAt_idx" ON "BotAlert"("readByAdmin", "createdAt");

-- ══════════════════════════════════════════════════════════════════════════════
-- BOT 8 — AMPLIFIER (Social proof + visual distribution)
-- ══════════════════════════════════════════════════════════════════════════════

-- AddColumn to Product
ALTER TABLE "Product" ADD COLUMN "ratingAvg" DECIMAL(3,2);
ALTER TABLE "Product" ADD COLUMN "ratingCount" INTEGER NOT NULL DEFAULT 0;

-- CreateTable Review
CREATE TABLE "Review" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "orderId" TEXT,
    "author" TEXT NOT NULL,
    "email" TEXT,
    "rating" INTEGER NOT NULL,
    "title" TEXT,
    "body" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "publishedAt" TIMESTAMP(3),

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Review_productId_idx" ON "Review"("productId");
CREATE INDEX "Review_status_publishedAt_idx" ON "Review"("status", "publishedAt");

ALTER TABLE "Review" ADD CONSTRAINT "Review_productId_fkey" 
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable PinterestPin
CREATE TABLE "PinterestPin" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "boardName" TEXT NOT NULL,
    "pinterestPinId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "postedAt" TIMESTAMP(3),

    CONSTRAINT "PinterestPin_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "PinterestPin_productId_boardName_idx" ON "PinterestPin"("productId", "boardName");
CREATE INDEX "PinterestPin_status_idx" ON "PinterestPin"("status");

ALTER TABLE "PinterestPin" ADD CONSTRAINT "PinterestPin_productId_fkey" 
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
