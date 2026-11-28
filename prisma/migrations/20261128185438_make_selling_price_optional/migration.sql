-- MakeProductSellingPriceNullable
ALTER TABLE "Product" ALTER COLUMN "sellingPrice" DROP NOT NULL;
