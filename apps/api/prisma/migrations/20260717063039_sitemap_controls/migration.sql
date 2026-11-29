-- AlterTable
ALTER TABLE "Blog" ADD COLUMN     "excludeFromSitemap" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "excludeFromSitemap" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Page" ADD COLUMN     "excludeFromSitemap" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "excludeFromSitemap" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "SiteSetting" ADD COLUMN     "customSitemapXml" TEXT,
ADD COLUMN     "sitemapMode" TEXT NOT NULL DEFAULT 'AUTO';
