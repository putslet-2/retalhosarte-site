-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "labelUrl" TEXT,
ADD COLUMN     "melhorEnvioOrderId" TEXT,
ADD COLUMN     "shippingCep" TEXT,
ADD COLUMN     "shippingCity" TEXT,
ADD COLUMN     "shippingComplement" TEXT,
ADD COLUMN     "shippingCost" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "shippingNeighborhood" TEXT,
ADD COLUMN     "shippingNumber" TEXT,
ADD COLUMN     "shippingService" TEXT,
ADD COLUMN     "shippingState" TEXT,
ADD COLUMN     "shippingStreet" TEXT,
ADD COLUMN     "trackingCode" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "heightCm" INTEGER NOT NULL DEFAULT 15,
ADD COLUMN     "lengthCm" INTEGER NOT NULL DEFAULT 20,
ADD COLUMN     "weightGrams" INTEGER NOT NULL DEFAULT 300,
ADD COLUMN     "widthCm" INTEGER NOT NULL DEFAULT 15;
