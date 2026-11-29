import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import "dotenv/config";

const prisma = new PrismaClient();
const img = (seed, w, h) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

async function main() {
  console.log("Seeding database...");

  /* ---------------- USERS ---------------- */
  const adminPassword = await bcrypt.hash("Admin@123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@store.com" },
    update: {},
    create: { name: "Store Admin", email: "admin@store.com", password: adminPassword, role: "ADMIN", isVerified: true },
  });

  const demoPassword = await bcrypt.hash("Demo@123", 12);
  const demoUser = await prisma.user.upsert({
    where: { email: "demo@store.com" },
    update: {},
    create: { name: "Demo Customer", email: "demo@store.com", password: demoPassword, role: "USER", isVerified: true, phone: "+1 555 123 4567" },
  });

  const reviewerNames = ["Sarah Ahmed", "Bilal Khan", "Ayesha Malik", "Usman Tariq", "Hina Raza"];
  const reviewers = [];
  for (const name of reviewerNames) {
    const email = `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`;
    const u = await prisma.user.upsert({
      where: { email }, update: {},
      create: { name, email, password: await bcrypt.hash("Password@123", 12), role: "USER", isVerified: true },
    });
    reviewers.push(u);
  }

  let demoAddress = await prisma.address.findFirst({ where: { userId: demoUser.id } });
  if (!demoAddress) {
    demoAddress = await prisma.address.create({
      data: {
        userId: demoUser.id, fullName: "Demo Customer", phone: "+1 555 123 4567",
        line1: "221B Market Street", city: "Springfield", country: "United States", isDefault: true,
      },
    });
  }

  console.log(`Admin: admin@store.com / Admin@123`);
  console.log(`Demo user: demo@store.com / Demo@123`);

  /* ---------------- SITE SETTINGS ---------------- */
  await prisma.siteSetting.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      siteName: "MyStore",
      contactEmail: "support@mystore.com",
      contactPhone: "+1 (555) 000-0000",
      address: "123 Market Street, Your City",
      defaultMetaTitle: "MyStore - Shop the best products online",
      defaultMetaDescription: "Discover quality products at great prices. Fast shipping, easy returns.",
    },
  });

  /* ---------------- HOME PAGE SECTIONS (admin-editable titles/order/visibility) ---------------- */
  const homeSectionDefs = [
    { type: "BANNER", sortOrder: 0 },
    { type: "CATEGORIES", sortOrder: 1, title: "Shop by Category" },
    { type: "NEW_ARRIVALS", sortOrder: 2, title: "New Arrivals", subtitle: "Fresh off the shelf" },
    { type: "ON_SALE", sortOrder: 3, title: "On Sale", subtitle: "Grab these deals before they're gone" },
    { type: "FEATURED", sortOrder: 4, title: "Featured Products", subtitle: "Hand-picked for you" },
    { type: "BRANDS", sortOrder: 5, title: "Our Brands" },
    { type: "REVIEWS", sortOrder: 6, title: "What Our Customers Say" },
    { type: "BLOGS", sortOrder: 7, title: "From the Blog" },
  ];
  for (const s of homeSectionDefs) {
    const exists = await prisma.homeSection.findFirst({ where: { type: s.type } });
    if (!exists) await prisma.homeSection.create({ data: { ...s, isActive: true } });
  }

  /* ---------------- ABOUT PAGE ---------------- */
  await prisma.page.upsert({
    where: { slug: "about" },
    update: {},
    create: {
      slug: "about",
      title: "About MyStore",
      content: `<p>MyStore was founded with a simple mission: bring quality products to everyone at honest prices. Since day one, we've focused on curating items we'd genuinely want in our own homes — from everyday essentials to the latest gadgets.</p><p>We work directly with trusted brands and manufacturers to cut out the middleman, which means better prices for you without compromising on quality. Every order is backed by our easy 30-day return policy and a support team that actually answers the phone.</p><p>Thank you for shopping with us — we're glad you're here.</p>`,
      metaTitle: "About Us - MyStore",
      metaDescription: "Learn about MyStore's mission to deliver quality products at honest prices with fast shipping and easy returns.",
    },
  });

  const seoOnlyPages = [
    { slug: "home", title: "Home", metaTitle: "MyStore - Shop the best products online", metaDescription: "Discover quality products at great prices. Fast shipping, easy returns.", focusKeyword: "online store" },
    { slug: "shop", title: "Shop", metaTitle: "Shop All Products - MyStore", metaDescription: "Browse our full catalog of quality products at great prices.", focusKeyword: "shop online" },
    { slug: "contact", title: "Contact", metaTitle: "Contact Us - MyStore", metaDescription: "Get in touch with our team — we're happy to help.", focusKeyword: "contact us" },
    { slug: "blog", title: "Blog", metaTitle: "Blog - MyStore", metaDescription: "Tips, guides, and news from our store.", focusKeyword: "store blog" },
  ];
  for (const p of seoOnlyPages) {
    await prisma.page.upsert({ where: { slug: p.slug }, update: {}, create: p });
  }

  /* ---------------- CATEGORIES ---------------- */
  const categoryDefs = [
    { name: "Electronics", desc: "Phones, laptops, audio and the latest gadgets.", featured: true },
    { name: "Fashion", desc: "Apparel and accessories for every season.", featured: true },
    { name: "Home & Kitchen", desc: "Everything to make your house feel like home.", featured: true },
    { name: "Beauty & Personal Care", desc: "Skincare, haircare and grooming essentials.", featured: true },
    { name: "Sports & Outdoors", desc: "Gear up for your next adventure.", featured: false },
    { name: "Books & Stationery", desc: "Stories, journals, and everything in between.", featured: false },
  ];

  const categories = {};
  for (const c of categoryDefs) {
    const slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    categories[c.name] = await prisma.category.upsert({
      where: { slug },
      update: {},
      create: {
        name: c.name, slug, description: c.desc, isFeatured: c.featured,
        imageUrl: img(slug, 400, 400), imageAlt: `${c.name} category`,
        metaTitle: `${c.name} - MyStore`, metaDescription: c.desc, focusKeyword: c.name.toLowerCase(),
      },
    });
  }

  /* ---------------- BRANDS ---------------- */
  const brandDefs = ["Nova", "Apex", "Urban Craft", "Wildpeak", "Lumen"];
  const brands = {};
  for (const name of brandDefs) {
    const slug = name.toLowerCase().replace(/\s+/g, "-");
    brands[name] = await prisma.brand.upsert({
      where: { slug }, update: {},
      create: { name, slug, logoUrl: img(`brand-${slug}`, 300, 150), logoAlt: `${name} logo` },
    });
  }

  /* ---------------- PRODUCTS ---------------- */
  const productDefs = [
    { name: "Wireless Noise-Cancelling Headphones", cat: "Electronics", brand: "Nova", price: 89.99, compareAt: 129.99, featured: true, sale: true, desc: "Immersive sound with active noise cancellation and 30-hour battery life." },
    { name: "Smart Fitness Watch", cat: "Electronics", brand: "Apex", price: 59.99, compareAt: 79.99, featured: true, sale: true, desc: "Track your workouts, heart rate, and sleep with this all-day smartwatch." },
    { name: "Portable Bluetooth Speaker", cat: "Electronics", brand: "Nova", price: 34.99, compareAt: null, featured: false, sale: false, desc: "Compact speaker with rich bass and 12-hour playtime, water resistant." },
    { name: "4K Action Camera", cat: "Electronics", brand: "Apex", price: 119.99, compareAt: 149.99, featured: true, sale: true, desc: "Capture every adventure in stunning 4K with waterproof housing included." },
    { name: "Mechanical Keyboard RGB", cat: "Electronics", brand: "Lumen", price: 74.99, compareAt: null, featured: false, sale: false, desc: "Tactile mechanical switches with customizable RGB backlighting." },

    { name: "Classic Denim Jacket", cat: "Fashion", brand: "Urban Craft", price: 54.99, compareAt: 69.99, featured: true, sale: true, desc: "Timeless denim jacket with a relaxed fit, built to last.", variants: [{ name: "Size", values: ["S", "M", "L", "XL"] }] },
    { name: "Everyday Cotton T-Shirt", cat: "Fashion", brand: "Urban Craft", price: 19.99, compareAt: null, featured: false, sale: false, desc: "Soft, breathable cotton tee for everyday comfort.", variants: [{ name: "Size", values: ["S", "M", "L", "XL"] }, { name: "Color", values: ["Black", "White", "Navy"] }] },
    { name: "Leather Crossbody Bag", cat: "Fashion", brand: "Urban Craft", price: 64.99, compareAt: 84.99, featured: true, sale: true, desc: "Genuine leather crossbody bag with adjustable strap." },
    { name: "Running Sneakers", cat: "Fashion", brand: "Wildpeak", price: 79.99, compareAt: null, featured: true, sale: false, desc: "Lightweight running sneakers with responsive cushioning.", variants: [{ name: "Size", values: ["7", "8", "9", "10", "11"] }] },

    { name: "Ceramic Non-Stick Cookware Set", cat: "Home & Kitchen", brand: "Lumen", price: 99.99, compareAt: 139.99, featured: true, sale: true, desc: "10-piece ceramic non-stick cookware set, oven safe up to 450°F." },
    { name: "Stainless Steel French Press", cat: "Home & Kitchen", brand: "Lumen", price: 29.99, compareAt: null, featured: false, sale: false, desc: "Brew rich, full-flavored coffee with this durable French press." },
    { name: "Cozy Knit Throw Blanket", cat: "Home & Kitchen", brand: "Urban Craft", price: 39.99, compareAt: 49.99, featured: false, sale: true, desc: "Soft chunky-knit throw blanket, perfect for any season." },

    { name: "Vitamin C Facial Serum", cat: "Beauty & Personal Care", brand: "Nova", price: 24.99, compareAt: 32.99, featured: true, sale: true, desc: "Brightening serum with vitamin C and hyaluronic acid." },
    { name: "Bamboo Hair Brush Set", cat: "Beauty & Personal Care", brand: "Nova", price: 14.99, compareAt: null, featured: false, sale: false, desc: "Eco-friendly bamboo brush set for smooth, tangle-free hair." },

    { name: "Yoga Mat with Carry Strap", cat: "Sports & Outdoors", brand: "Wildpeak", price: 27.99, compareAt: 34.99, featured: true, sale: true, desc: "Extra-thick non-slip yoga mat with carry strap included." },
    { name: "Insulated Water Bottle 32oz", cat: "Sports & Outdoors", brand: "Wildpeak", price: 21.99, compareAt: null, featured: false, sale: false, desc: "Double-wall insulated bottle keeps drinks cold for 24 hours." },

    { name: "Leather-Bound Journal", cat: "Books & Stationery", brand: "Urban Craft", price: 16.99, compareAt: null, featured: false, sale: false, desc: "Hand-crafted leather journal with 200 lined pages." },
  ];

  const createdProducts = [];
  let skuCounter = 1000;

  for (const p of productDefs) {
    const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const sku = `SKU-${skuCounter++}`;

    const product = await prisma.product.upsert({
      where: { slug },
      update: {},
      create: {
        name: p.name, slug, sku,
        shortDescription: p.desc,
        description: `<p>${p.desc}</p><p>Designed with care and built to last, this product is backed by our 30-day satisfaction guarantee.</p>`,
        price: p.price, compareAtPrice: p.compareAt, stock: 40 + Math.floor(Math.random() * 60),
        isFeatured: p.featured, isOnSale: p.sale,
        categoryId: categories[p.cat].id, brandId: brands[p.brand].id,
        metaTitle: `${p.name} - MyStore`, metaDescription: p.desc, focusKeyword: p.name.toLowerCase(),
        images: {
          create: [
            { url: img(slug, 800, 800), altText: p.name, isPrimary: true, sortOrder: 0 },
            { url: img(`${slug}-2`, 800, 800), altText: `${p.name} alternate view`, isPrimary: false, sortOrder: 1 },
          ],
        },
        ...(p.variants && {
          variants: {
            create: p.variants.flatMap((group) =>
              group.values.map((v) => ({ name: group.name, value: v, stock: 15 + Math.floor(Math.random() * 20) }))
            ),
          },
        }),
      },
    });
    createdProducts.push(product);
  }

  /* ---------------- BANNERS (homepage slider) ---------------- */
  const bannerDefs = [
    { title: "Summer Sale Is Live", subtitle: "Up to 40% off selected electronics and fashion.", buttonText: "Shop the Sale", linkUrl: "/products?onSale=true" },
    { title: "New Arrivals Weekly", subtitle: "Fresh styles and gadgets added every week.", buttonText: "Explore New In", linkUrl: "/products?sort=newest" },
    { title: "Free Shipping Over $50", subtitle: "Fast, reliable delivery right to your door.", buttonText: "Start Shopping", linkUrl: "/products" },
  ];
  for (let i = 0; i < bannerDefs.length; i++) {
    const b = bannerDefs[i];
    const exists = await prisma.banner.findFirst({ where: { title: b.title } });
    if (!exists) {
      await prisma.banner.create({ data: { ...b, imageUrl: img(`banner-${i}`, 1920, 800), imageAlt: b.title, sortOrder: i } });
    }
  }

  /* ---------------- BLOGS ---------------- */
  const blogDefs = [
    { title: "5 Tech Gadgets You Didn't Know You Needed", excerpt: "From noise-cancelling headphones to smart watches, here's what's trending this season.", author: "MyStore Team" },
    { title: "How to Style Denim for Every Season", excerpt: "A practical guide to getting the most wear out of your favorite denim pieces.", author: "MyStore Team" },
    { title: "Building a Cozy Home on Any Budget", excerpt: "Simple swaps and additions that make a big difference in how your home feels.", author: "MyStore Team" },
  ];
  for (const b of blogDefs) {
    const slug = b.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    await prisma.blog.upsert({
      where: { slug }, update: {},
      create: {
        title: b.title, slug, excerpt: b.excerpt, authorName: b.author, isPublished: true,
        coverImageUrl: img(slug, 1200, 630), coverImageAlt: b.title,
        content: `<p>${b.excerpt}</p><p>Here at MyStore, we love helping our customers make the most of what they buy. In this post, we break down practical tips you can use right away, whether you're shopping for yourself or someone else.</p><p>As always, browse our <a href="/products">full catalog</a> for more ideas.</p>`,
        metaTitle: b.title, metaDescription: b.excerpt, focusKeyword: b.title.split(" ").slice(0, 3).join(" ").toLowerCase(),
      },
    });
  }

  /* ---------------- DEMO ORDER (so demo user can leave reviews) ---------------- */
  const demoOrderProducts = createdProducts.slice(0, 3);
  const existingDemoOrder = await prisma.order.findFirst({ where: { userId: demoUser.id } });

  if (!existingDemoOrder) {
    const subtotal = demoOrderProducts.reduce((sum, p) => sum + Number(p.price), 0);
    await prisma.order.create({
      data: {
        orderNumber: `ORD-DEMO-${Date.now().toString(36).toUpperCase()}`,
        userId: demoUser.id, addressId: demoAddress.id,
        subtotal, discountAmount: 0, shippingFee: 0, total: subtotal,
        status: "DELIVERED", paymentStatus: "PAID", paymentMethod: "COD",
        items: { create: demoOrderProducts.map((p) => ({ productId: p.id, name: p.name, price: p.price, quantity: 1 })) },
        trackingHistory: {
          create: [
            { status: "PENDING", note: "Order placed." },
            { status: "CONFIRMED", note: "Payment confirmed." },
            { status: "SHIPPED", note: "Package shipped." },
            { status: "DELIVERED", note: "Delivered to customer." },
          ],
        },
      },
    });
  }

  /* ---------------- REVIEWS (approved, spread across products) ---------------- */
  const reviewTexts = [
    { rating: 5, title: "Exceeded expectations", comment: "Quality is fantastic and it arrived faster than expected. Highly recommend!" },
    { rating: 4, title: "Really good value", comment: "Does exactly what it says. Only minor gripe is the packaging could be better." },
    { rating: 5, title: "Will buy again", comment: "This is my second order and it's just as good as the first. Great store." },
    { rating: 4, title: "Solid quality", comment: "Nicely made, feels durable. Took a star off only because sizing ran a little small." },
    { rating: 5, title: "Perfect", comment: "Exactly as described. Customer service was also super helpful when I had questions." },
  ];

  let reviewIdx = 0;
  for (const product of createdProducts.slice(0, 10)) {
    const numReviews = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < numReviews; i++) {
      const reviewer = reviewers[reviewIdx % reviewers.length];
      const text = reviewTexts[reviewIdx % reviewTexts.length];
      reviewIdx++;
      await prisma.review.upsert({
        where: { productId_userId: { productId: product.id, userId: reviewer.id } },
        update: {},
        create: { productId: product.id, userId: reviewer.id, rating: text.rating, title: text.title, comment: text.comment, isApproved: true },
      });
    }
  }

  await prisma.review.upsert({
    where: { productId_userId: { productId: demoOrderProducts[0].id, userId: demoUser.id } },
    update: {},
    create: { productId: demoOrderProducts[0].id, userId: demoUser.id, rating: 5, title: "Love it!", comment: "Bought this last week and I'm already ordering another one as a gift.", isApproved: true },
  });

  for (const product of createdProducts) {
    const agg = await prisma.review.aggregate({ where: { productId: product.id, isApproved: true }, _avg: { rating: true }, _count: true });
    await prisma.product.update({ where: { id: product.id }, data: { avgRating: agg._avg.rating || 0, reviewCount: agg._count } });
  }

  /* ---------------- COUPON ---------------- */
  await prisma.coupon.upsert({
    where: { code: "WELCOME10" }, update: {},
    create: { code: "WELCOME10", discountType: "PERCENTAGE", discountValue: 10, minOrderValue: 0, isActive: true },
  });

  console.log("Seeding complete.");
  console.log("---");
  console.log("Login credentials:");
  console.log("  Admin: admin@store.com / Admin@123");
  console.log("  Demo user: demo@store.com / Demo@123");
  console.log("  Coupon code: WELCOME10 (10% off)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
