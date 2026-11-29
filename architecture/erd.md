# Entity-Relationship Diagram

Generated from `apps/api/prisma/schema.prisma`. Renders natively on GitHub.

```mermaid
erDiagram
    User ||--o{ RefreshToken : has
    User ||--o{ Address : has
    User ||--o| Cart : owns
    User ||--o{ Order : places
    User ||--o{ Review : writes
    User ||--o{ WishlistItem : saves

    Cart ||--o{ CartItem : contains
    Product ||--o{ CartItem : "referenced by"
    ProductVariant ||--o{ CartItem : "referenced by"

    Category ||--o{ Category : "parent / sub-category"
    Category ||--o{ Product : categorizes
    Brand ||--o{ Product : makes

    Product ||--o{ ProductImage : has
    Product ||--o{ ProductVariant : has
    Product ||--o{ Review : receives
    Product ||--o{ WishlistItem : "saved as"
    Product ||--o{ OrderItem : "purchased as"
    ProductVariant ||--o{ OrderItem : "purchased as"

    Order ||--o{ OrderItem : contains
    Order ||--o{ OrderTracking : "status history"
    Order }o--o| Address : "ships to"
    Order }o--o| Coupon : "discounted by"

    User {
        string id PK
        string name
        string email UK
        string password
        string phone
        Role role "ADMIN | USER"
        boolean isVerified
        boolean isActive
        string passwordResetToken UK
        datetime passwordResetExpires
    }

    Address {
        string id PK
        string userId FK
        string fullName
        string phone
        string line1
        string city
        string country
        boolean isDefault
    }

    Category {
        string id PK
        string name
        string slug UK
        string parentId FK
        boolean isFeatured
        boolean isActive
        boolean excludeFromSitemap
        string metaTitle
        string focusKeyword
    }

    Brand {
        string id PK
        string name
        string slug UK
        string logoUrl
    }

    Product {
        string id PK
        string name
        string slug UK
        string sku UK
        decimal price
        decimal compareAtPrice
        int stock
        boolean isFeatured
        boolean isOnSale
        boolean isActive
        boolean excludeFromSitemap
        string categoryId FK
        string brandId FK
        float avgRating
        int reviewCount
        string metaTitle
        string focusKeyword
    }

    ProductImage {
        string id PK
        string productId FK
        string url
        string altText
        boolean isPrimary
    }

    ProductVariant {
        string id PK
        string productId FK
        string name "e.g. Size"
        string value "e.g. XL"
        decimal priceDiff
        int stock
    }

    Cart {
        string id PK
        string userId FK "unique"
    }

    CartItem {
        string id PK
        string cartId FK
        string productId FK
        string variantId FK
        int quantity
    }

    WishlistItem {
        string id PK
        string userId FK
        string productId FK
    }

    Order {
        string id PK
        string orderNumber UK
        string userId FK
        string addressId FK
        string couponId FK
        decimal subtotal
        decimal discountAmount
        decimal shippingFee
        decimal total
        OrderStatus status
        PaymentStatus paymentStatus
        PaymentMethod paymentMethod
        string stripePaymentId
    }

    OrderItem {
        string id PK
        string orderId FK
        string productId FK
        string variantId FK
        string name "snapshot"
        decimal price "snapshot"
        int quantity
    }

    OrderTracking {
        string id PK
        string orderId FK
        OrderStatus status
        string note
        datetime createdAt
    }

    Coupon {
        string id PK
        string code UK
        DiscountType discountType
        decimal discountValue
        decimal minOrderValue
        int usageLimit
        int usedCount
        datetime expiresAt
    }

    Review {
        string id PK
        string productId FK
        string userId FK
        int rating "1-5"
        string title
        string comment
        boolean isApproved
    }

    RefreshToken {
        string id PK
        string token UK
        string userId FK
        datetime expiresAt
    }
```

## CMS / Site-Configuration Entities

These support the admin-editable homepage, pages, blog, and SEO — intentionally decoupled from the commerce entities above since they don't participate in checkout.

```mermaid
erDiagram
    HomeSection {
        string id PK
        string type "BANNER | CATEGORIES | NEW_ARRIVALS | ON_SALE | FEATURED | BRANDS | REVIEWS | BLOGS"
        string title
        string subtitle
        boolean isActive
        int sortOrder
        json config "hand-picked productIds/categoryIds/etc"
    }

    Banner {
        string id PK
        string title
        string imageUrl
        string linkUrl
        boolean isActive
        int sortOrder
    }

    Page {
        string id PK
        string slug UK "about, contact, home, shop, blog..."
        string title
        string content "rich text HTML"
        PageStatus status
        boolean excludeFromSitemap
        string metaTitle
        string focusKeyword
    }

    Blog {
        string id PK
        string title
        string slug UK
        string content "rich text HTML"
        boolean isPublished
        boolean excludeFromSitemap
        string metaTitle
        string focusKeyword
    }

    SitemapEntry {
        string id PK
        string url UK
        string priority
        string changefreq
        boolean isActive
    }

    SiteSetting {
        string id PK "singleton"
        string siteName
        string sitemapMode "AUTO | CUSTOM | DISABLED"
        string customSitemapXml
        string defaultMetaTitle
    }

    ContactMessage {
        string id PK
        string name
        string email
        string message
        boolean isRead
    }
```

## Notes

- All primary keys are UUIDs (`@default(uuid())`).
- `CartItem` has a compound unique constraint on `(cartId, productId, variantId)`; `Review` and `WishlistItem` are similarly unique per `(productId, userId)` — enforced at the database level via Prisma `@@unique`.
- `Order.total`, `Product.price`, and all other money fields use Prisma `Decimal` (backed by Postgres `NUMERIC`) rather than floats, to avoid rounding errors.
