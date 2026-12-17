// The catalogue of ultraskinrevive.com (names, prices, SKUs and copy as published there).
// Photos: public/images/products/<id>.webp (portrait crop for cards) and <id>-wide.webp (whole photo).

export type LineSlug = "aesthetic-injectables" | "devices" | "makeup" | "skin-care";

export type Product = {
  /** also the route: /products/<id> */
  id: string;
  /** full product name, as sold */
  name: string;
  /** name without the brand prefix — for cards and headings */
  shortName: string;
  line: LineSlug;
  /** USD */
  price: number;
  sku: string;
  /** one-line description */
  short: string;
  description: string;
  features: { title: string; items: string[] };
  usage: { title: string; body: string };
  /** only for trained practitioners (injectables and devices) */
  professional: boolean;
  /** 1030 × 1501 portrait crop */
  image: string;
  /** the whole photo, uncropped */
  wide: { src: string; width: number; height: number };
};

export const products: Product[] = [
  {
    id: "reglow-booster",
    name: "UltraSkinRevive ReGlow Booster",
    shortName: "ReGlow Booster",
    line: "aesthetic-injectables",
    price: 350,
    sku: "USR-3004",
    short: "A revitalizing skin booster that restores glow, hydration, and skin vitality.",
    description: "ReGlow Booster is a premium injectable skin treatment formulated to enhance radiance, hydration, and overall skin quality. Enriched with advanced regenerative ingredients, it supports skin repair, improves texture, and boosts luminosity. Ideal for dull, tired, or dehydrated skin, ReGlow delivers visible rejuvenation with a natural, healthy finish.",
    features: {
      title: "Key Benefits",
      items: [
        "Professional-grade formulation",
        "Visible rejuvenation results",
        "Enhanced skin quality",
        "Long-lasting effects",
        "Minimal downtime"
      ]
    },
    usage: {
      title: "Application",
      body: "For professional use only. Administered by qualified practitioners."
    },
    professional: true,
    image: "/images/products/reglow-booster.webp",
    wide: {
      src: "/images/products/reglow-booster-wide.webp",
      width: 1500,
      height: 1500
    }
  },
  {
    id: "purederma-booster",
    name: "UltraSkinRevive PureDerma Booster",
    shortName: "PureDerma Booster",
    line: "aesthetic-injectables",
    price: 350,
    sku: "USR-3005",
    short: "A calming and regenerating booster for sensitive and stressed skin.",
    description: "UltraSkinRevive PureDerma Booster is designed to soothe, repair, and strengthen compromised skin. Its advanced formulation supports skin barrier recovery, reduces irritation, and improves hydration levels. Perfect for post-procedure care or sensitive skin conditions, PureDerma helps restore balance and long-lasting comfort.",
    features: {
      title: "Key Benefits",
      items: [
        "Professional-grade formulation",
        "Visible rejuvenation results",
        "Enhanced skin quality",
        "Long-lasting effects",
        "Minimal downtime"
      ]
    },
    usage: {
      title: "Application",
      body: "For professional use only. Administered by qualified practitioners."
    },
    professional: true,
    image: "/images/products/purederma-booster.webp",
    wide: {
      src: "/images/products/purederma-booster-wide.webp",
      width: 1500,
      height: 1500
    }
  },
  {
    id: "exorepair-booster",
    name: "UltraSkinRevive ExoRepair Booster",
    shortName: "ExoRepair Booster",
    line: "aesthetic-injectables",
    price: 150,
    sku: "USR-3006",
    short: "Advanced exosome-based booster for intensive skin regeneration.",
    description: "ExoRepair Booster utilizes cutting-edge exosome technology to accelerate skin repair and rejuvenation. It enhances cellular communication, stimulates collagen production, and improves skin resilience. This booster is ideal for anti-aging protocols, post-procedure recovery, and overall skin revitalization.",
    features: {
      title: "Key Benefits",
      items: [
        "Professional-grade formulation",
        "Visible rejuvenation results",
        "Enhanced skin quality",
        "Long-lasting effects",
        "Minimal downtime"
      ]
    },
    usage: {
      title: "Application",
      body: "For professional use only. Administered by qualified practitioners."
    },
    professional: true,
    image: "/images/products/exorepair-booster.webp",
    wide: {
      src: "/images/products/exorepair-booster-wide.webp",
      width: 1500,
      height: 1500
    }
  },
  {
    id: "exoscalp-therapy",
    name: "UltraSkinRevive ExoScalp Therapy",
    shortName: "ExoScalp Therapy",
    line: "aesthetic-injectables",
    price: 450,
    sku: "USR-3008",
    short: "Targeted exosome treatment for scalp health and hair vitality.",
    description: "ExoScalp Therapy is a specialized exosome-based solution formulated to improve scalp condition and support healthy hair growth. It enhances follicle function, reduces inflammation, and revitalizes the scalp environment. Ideal for hair restoration protocols, this therapy strengthens hair from the root for healthier, fuller-looking results.",
    features: {
      title: "Key Benefits",
      items: [
        "Professional-grade formulation",
        "Visible rejuvenation results",
        "Enhanced skin quality",
        "Long-lasting effects",
        "Minimal downtime"
      ]
    },
    usage: {
      title: "Application",
      body: "For professional use only. Administered by qualified practitioners."
    },
    professional: true,
    image: "/images/products/exoscalp-therapy.webp",
    wide: {
      src: "/images/products/exoscalp-therapy-wide.webp",
      width: 1500,
      height: 1500
    }
  },
  {
    id: "ha-comfortfill",
    name: "UltraSkinRevive HA ComfortFill",
    shortName: "HA ComfortFill",
    line: "aesthetic-injectables",
    price: 450,
    sku: "USR-3010",
    short: "Hyaluronic acid filler with lidocaine for enhanced patient comfort.",
    description: "HA ComfortFill combines premium hyaluronic acid with lidocaine to provide effective volumizing results with minimal discomfort. It offers excellent molding capability, smooth injection, and natural integration into the tissue. Ideal for patients seeking comfort without compromising aesthetic results.",
    features: {
      title: "Key Benefits",
      items: [
        "Professional-grade formulation",
        "Visible rejuvenation results",
        "Enhanced skin quality",
        "Long-lasting effects",
        "Minimal downtime"
      ]
    },
    usage: {
      title: "Application",
      body: "For professional use only. Administered by qualified practitioners."
    },
    professional: true,
    image: "/images/products/ha-comfortfill.webp",
    wide: {
      src: "/images/products/ha-comfortfill-wide.webp",
      width: 1500,
      height: 1486
    }
  },
  {
    id: "secretlift-threads",
    name: "UltraSkinRevive SecretLift Threads",
    shortName: "SecretLift Threads",
    line: "aesthetic-injectables",
    price: 350,
    sku: "USR-3011",
    short: "Precision lifting threads for natural facial elevation.",
    description: "SecretLift Threads provide effective, minimally invasive lifting and tightening of the skin. Designed for facial contouring and rejuvenation, these threads stimulate collagen production while delivering immediate lifting effects. They offer natural-looking results with minimal downtime.",
    features: {
      title: "Key Benefits",
      items: [
        "Professional-grade formulation",
        "Visible rejuvenation results",
        "Enhanced skin quality",
        "Long-lasting effects",
        "Minimal downtime"
      ]
    },
    usage: {
      title: "Application",
      body: "For professional use only. Administered by qualified practitioners."
    },
    professional: true,
    image: "/images/products/secretlift-threads.webp",
    wide: {
      src: "/images/products/secretlift-threads-wide.webp",
      width: 1500,
      height: 1500
    }
  },
  {
    id: "miraclelift-series",
    name: "UltraSkinRevive MiracleLift Series",
    shortName: "MiracleLift Series",
    line: "aesthetic-injectables",
    price: 150,
    sku: "USR-3012",
    short: "Advanced lifting threads for enhanced support and definition.",
    description: "The MiracleLift Series is engineered for superior lifting strength and long-lasting support. These threads improve skin firmness, redefine contours, and enhance facial structure. Ideal for customized lifting treatments, MiracleLift delivers visible and durable rejuvenation.",
    features: {
      title: "Key Benefits",
      items: [
        "Professional-grade formulation",
        "Visible rejuvenation results",
        "Enhanced skin quality",
        "Long-lasting effects",
        "Minimal downtime"
      ]
    },
    usage: {
      title: "Application",
      body: "For professional use only. Administered by qualified practitioners."
    },
    professional: true,
    image: "/images/products/miraclelift-series.webp",
    wide: {
      src: "/images/products/miraclelift-series-wide.webp",
      width: 1500,
      height: 1500
    }
  },
  {
    id: "skinart-ampoules",
    name: "UltraSkinRevive SkinArt Ampoules",
    shortName: "SkinArt Ampoules",
    line: "aesthetic-injectables",
    price: 250,
    sku: "USR-3015",
    short: "Luxury ampoules for intensive skin nourishment and glow.",
    description: "SkinArt Ampoules deliver concentrated active ingredients to deeply nourish and revitalize the skin. Designed for professional and home use, they improve hydration, brightness, and skin texture, offering visible results with every application.",
    features: {
      title: "Key Benefits",
      items: [
        "Professional-grade formulation",
        "Visible rejuvenation results",
        "Enhanced skin quality",
        "Long-lasting effects",
        "Minimal downtime"
      ]
    },
    usage: {
      title: "Application",
      body: "For professional use only. Administered by qualified practitioners."
    },
    professional: true,
    image: "/images/products/skinart-ampoules.webp",
    wide: {
      src: "/images/products/skinart-ampoules-wide.webp",
      width: 1500,
      height: 1500
    }
  },
  {
    id: "mesopulse-injector",
    name: "UltraSkinRevive MesoPulse Injector",
    shortName: "MesoPulse Injector",
    line: "devices",
    price: 1200,
    sku: "USR-3001",
    short: "A precision mesotherapy injector designed for controlled, consistent, and comfortable skin treatments.",
    description: "UltraSkinRevive MesoPulse Injector is an advanced mesotherapy delivery system engineered for accuracy, safety, and efficiency. It allows precise control of injection depth, speed, and dosage, ensuring uniform distribution of active solutions across the treatment area. Designed for face, scalp, and body applications, MesoPulse enhances treatment outcomes while maximizing patient comfort, making it an essential device for modern aesthetic clinics.",
    features: {
      title: "Key Features",
      items: [
        "Precision control technology",
        "Ergonomic professional design",
        "Multiple treatment applications",
        "Medical-grade construction",
        "Easy sterilization and maintenance"
      ]
    },
    usage: {
      title: "Professional use",
      body: "Designed for use by trained aesthetic practitioners in clinical settings."
    },
    professional: true,
    image: "/images/products/mesopulse-injector.webp",
    wide: {
      src: "/images/products/mesopulse-injector-wide.webp",
      width: 1500,
      height: 1500
    }
  },
  {
    id: "dermashot-pro",
    name: "UltraSkinRevive DermaShot Pro",
    shortName: "DermaShot Pro",
    line: "devices",
    price: 599,
    sku: "USR-3002",
    short: "High-performance injector delivering consistent results with minimal discomfort.",
    description: "DermaShot Pro by UltraSkinRevive is a next-generation injector developed for professional aesthetic treatments. Its ergonomic design and advanced delivery mechanism provide stable pressure and precise injection depth, improving absorption of active ingredients. Ideal for skin rejuvenation, scalp therapy, and mesotherapy protocols, DermaShot Pro ensures reliable performance and premium patient experience.",
    features: {
      title: "Key Features",
      items: [
        "Precision control technology",
        "Ergonomic professional design",
        "Multiple treatment applications",
        "Medical-grade construction",
        "Easy sterilization and maintenance"
      ]
    },
    usage: {
      title: "Professional use",
      body: "Designed for use by trained aesthetic practitioners in clinical settings."
    },
    professional: true,
    image: "/images/products/dermashot-pro.webp",
    wide: {
      src: "/images/products/dermashot-pro-wide.webp",
      width: 1500,
      height: 1500
    }
  },
  {
    id: "celltick-precision-injector",
    name: "UltraSkinRevive CellTick Precision Injector",
    shortName: "CellTick Precision Injector",
    line: "devices",
    price: 1200,
    sku: "USR-3003",
    short: "Advanced injector for targeted, high-precision aesthetic treatments.",
    description: "UltraSkinRevive CellTick Precision Injector is designed to deliver aesthetic solutions with exceptional accuracy. Its controlled injection technology minimizes product waste and tissue trauma while ensuring consistent results. Suitable for facial rejuvenation, scalp treatments, and body applications, CellTick supports practitioners in achieving predictable and natural-looking outcomes.",
    features: {
      title: "Key Features",
      items: [
        "Precision control technology",
        "Ergonomic professional design",
        "Multiple treatment applications",
        "Medical-grade construction",
        "Easy sterilization and maintenance"
      ]
    },
    usage: {
      title: "Professional use",
      body: "Designed for use by trained aesthetic practitioners in clinical settings."
    },
    professional: true,
    image: "/images/products/celltick-precision-injector.webp",
    wide: {
      src: "/images/products/celltick-precision-injector-wide.webp",
      width: 1500,
      height: 1500
    }
  },
  {
    id: "ha-purefill",
    name: "UltraSkinRevive HA PureFill",
    shortName: "HA PureFill",
    line: "devices",
    price: 1500,
    sku: "USR-3009",
    short: "Pure hyaluronic acid filler for natural volume and contouring.",
    description: "UltraSkinRevive HA PureFill is a high-quality hyaluronic acid filler designed to restore volume, refine contours, and enhance facial harmony. Its smooth consistency ensures even distribution and natural-looking results. Suitable for facial lines, wrinkles, and contour enhancement, PureFill delivers predictable and long-lasting outcomes.",
    features: {
      title: "Key Features",
      items: [
        "Precision control technology",
        "Ergonomic professional design",
        "Multiple treatment applications",
        "Medical-grade construction",
        "Easy sterilization and maintenance"
      ]
    },
    usage: {
      title: "Professional use",
      body: "Designed for use by trained aesthetic practitioners in clinical settings."
    },
    professional: true,
    image: "/images/products/ha-purefill.webp",
    wide: {
      src: "/images/products/ha-purefill-wide.webp",
      width: 1500,
      height: 1486
    }
  },
  {
    id: "prp-purecell-kit",
    name: "UltraSkinRevive PRP PureCell Kit",
    shortName: "PRP PureCell Kit",
    line: "devices",
    price: 1200,
    sku: "USR-3013",
    short: "Professional PRP system for regenerative aesthetic treatments.",
    description: "The PRP PureCell Kit is designed to efficiently isolate high-quality platelet-rich plasma. It supports skin rejuvenation, hair restoration, and regenerative therapies by delivering concentrated growth factors. This system ensures reliable preparation and consistent clinical results.",
    features: {
      title: "Key Features",
      items: [
        "Precision control technology",
        "Ergonomic professional design",
        "Multiple treatment applications",
        "Medical-grade construction",
        "Easy sterilization and maintenance"
      ]
    },
    usage: {
      title: "Professional use",
      body: "Designed for use by trained aesthetic practitioners in clinical settings."
    },
    professional: true,
    image: "/images/products/prp-purecell-kit.webp",
    wide: {
      src: "/images/products/prp-purecell-kit-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "makeup-fixing-spray",
    name: "UltraSkinRevive Makeup Fixing Spray",
    shortName: "Makeup Fixing Spray",
    line: "makeup",
    price: 25,
    sku: "USR-3021",
    short: "Lightweight spray that sets makeup in place while refreshing and hydrating the skin.",
    description: "UltraSkinRevive Makeup Fixing Spray is a professional-grade finishing mist designed to lock in your makeup for hours while keeping the skin hydrated and comfortable. Its lightweight, non-sticky formula helps prevent makeup from fading, smudging, or settling into fine lines, providing a fresh, natural finish. Enriched with soothing and moisturizing ingredients.",
    features: {
      title: "Key Features",
      items: [
        "Long-lasting formula",
        "Professional quality pigments",
        "Comfortable all-day wear",
        "Suitable for all skin types"
      ]
    },
    usage: {
      title: "Application",
      body: "Apply as desired for a flawless, professional finish."
    },
    professional: false,
    image: "/images/products/makeup-fixing-spray.webp",
    wide: {
      src: "/images/products/makeup-fixing-spray-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "superfine-bb-cushion",
    name: "UltraSkin Superfine BB Cushion SPF 30 PA+++",
    shortName: "Superfine BB Cushion SPF 30 PA+++",
    line: "makeup",
    price: 65,
    sku: "USR-3022",
    short: "Lightweight BB cream with broad-spectrum sun protection for flawless coverage.",
    description: "UltraSkin Superfine BB Cushion SPF 30 PA+++ is a versatile skincare and makeup hybrid that delivers perfect coverage with sun protection. Infused with moisturizing ingredients, this BB cushion smooths imperfections, evens out skin tone, and provides a radiant, healthy glow. The built-in SPF 30 PA+++ shields the skin from harmful UV rays.",
    features: {
      title: "Key Features",
      items: [
        "Long-lasting formula",
        "Professional quality pigments",
        "Comfortable all-day wear",
        "Suitable for all skin types"
      ]
    },
    usage: {
      title: "Application",
      body: "Apply as desired for a flawless, professional finish."
    },
    professional: false,
    image: "/images/products/superfine-bb-cushion.webp",
    wide: {
      src: "/images/products/superfine-bb-cushion-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "nude-skin-glowing-cushion",
    name: "UltraSkinRevive Nude Skin Glowing Cushion SPF 30 PA+++",
    shortName: "Nude Skin Glowing Cushion SPF 30 PA+++",
    line: "makeup",
    price: 55,
    sku: "USR-3027",
    short: "Lightweight cushion foundation with radiant, glowing finish and sun protection.",
    description: "UltraSkinRevive Nude Skin Glowing Cushion SPF 30 PA+++ is a multi-functional cushion foundation that combines the benefits of makeup and skincare. Its lightweight formula delivers buildable coverage that evens out skin tone while enhancing the skin’s natural luminosity. With SPF 30 PA+++, it offers broad-spectrum sun protection.",
    features: {
      title: "Key Features",
      items: [
        "Long-lasting formula",
        "Professional quality pigments",
        "Comfortable all-day wear",
        "Suitable for all skin types"
      ]
    },
    usage: {
      title: "Application",
      body: "Apply as desired for a flawless, professional finish."
    },
    professional: false,
    image: "/images/products/nude-skin-glowing-cushion.webp",
    wide: {
      src: "/images/products/nude-skin-glowing-cushion-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "ultraliquid-lipstick",
    name: "UltraLiquid Lipstick",
    shortName: "UltraLiquid Lipstick",
    line: "makeup",
    price: 65,
    sku: "USR-3023",
    short: "High-pigment, long-lasting liquid lipstick with smooth, comfortable finish.",
    description: "UltraLiquid Lipstick is a luxurious, high-performance lip product designed to provide intense, long-lasting color without drying the lips. Its creamy, lightweight formula glides on effortlessly, delivering a smooth, even finish that stays vibrant throughout the day. Enriched with hydrating ingredients, it keeps lips soft and comfortable while resisting smudging and fading.",
    features: {
      title: "Key Features",
      items: [
        "Long-lasting formula",
        "Professional quality pigments",
        "Comfortable all-day wear",
        "Suitable for all skin types"
      ]
    },
    usage: {
      title: "Application",
      body: "Apply as desired for a flawless, professional finish."
    },
    professional: false,
    image: "/images/products/ultraliquid-lipstick.webp",
    wide: {
      src: "/images/products/ultraliquid-lipstick-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "ultralipstick-red",
    name: "UltraLipstick Red",
    shortName: "UltraLipstick Red",
    line: "makeup",
    price: 55,
    sku: "USR-3024",
    short: "Rich, creamy lipstick delivering intense color and long-lasting hydration.",
    description: "UltraLipstick is a premium lipstick designed to provide vibrant, full-coverage color with a silky, creamy texture. Enriched with nourishing ingredients, it keeps lips soft, hydrated, and comfortable throughout the day. Its highly pigmented formula glides on smoothly, enhancing the natural shape of the lips while delivering a polished, elegant look.",
    features: {
      title: "Key Features",
      items: [
        "Long-lasting formula",
        "Professional quality pigments",
        "Comfortable all-day wear",
        "Suitable for all skin types"
      ]
    },
    usage: {
      title: "Application",
      body: "Apply as desired for a flawless, professional finish."
    },
    professional: false,
    image: "/images/products/ultralipstick-red.webp",
    wide: {
      src: "/images/products/ultralipstick-red-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "ultralipstick-pink",
    name: "UltraLipstick Pink",
    shortName: "UltraLipstick Pink",
    line: "makeup",
    price: 65,
    sku: "USR-3025",
    short: "Rich, creamy lipstick delivering intense color and long-lasting hydration.",
    description: "UltraLipstick is a premium lipstick designed to provide vibrant, full-coverage color with a silky, creamy texture. Enriched with nourishing ingredients, it keeps lips soft, hydrated, and comfortable throughout the day. Its highly pigmented formula glides on smoothly for a polished, elegant look.",
    features: {
      title: "Key Features",
      items: [
        "Long-lasting formula",
        "Professional quality pigments",
        "Comfortable all-day wear",
        "Suitable for all skin types"
      ]
    },
    usage: {
      title: "Application",
      body: "Apply as desired for a flawless, professional finish."
    },
    professional: false,
    image: "/images/products/ultralipstick-pink.webp",
    wide: {
      src: "/images/products/ultralipstick-pink-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "ultralipstick-nude",
    name: "UltraLipstick Nude",
    shortName: "UltraLipstick Nude",
    line: "makeup",
    price: 35,
    sku: "USR-3026",
    short: "Rich, creamy lipstick delivering intense color and long-lasting hydration.",
    description: "UltraLipstick is a premium lipstick designed to provide vibrant, full-coverage color with a silky, creamy texture. Enriched with nourishing ingredients, it keeps lips soft, hydrated, and comfortable throughout the day. With its luxurious finish and long-lasting wear, it elevates your makeup routine.",
    features: {
      title: "Key Features",
      items: [
        "Long-lasting formula",
        "Professional quality pigments",
        "Comfortable all-day wear",
        "Suitable for all skin types"
      ]
    },
    usage: {
      title: "Application",
      body: "Apply as desired for a flawless, professional finish."
    },
    professional: false,
    image: "/images/products/ultralipstick-nude.webp",
    wide: {
      src: "/images/products/ultralipstick-nude-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "eyeshadow-palette",
    name: "UltraSkinRevive Eyeshadow Palette",
    shortName: "Eyeshadow Palette",
    line: "makeup",
    price: 65,
    sku: "USR-3031",
    short: "Highly pigmented, blendable shades for endless eye looks.",
    description: "UltraSkinRevive Eyeshadow Palette features a curated selection of rich, vibrant shades that allow for a wide range of eye-catching looks. Whether you’re aiming for a bold, smoky eye or a soft, everyday look, this palette provides the perfect combination of matte, shimmer, and metallic finishes. The highly pigmented formula blends effortlessly.",
    features: {
      title: "Key Features",
      items: [
        "Long-lasting formula",
        "Professional quality pigments",
        "Comfortable all-day wear",
        "Suitable for all skin types"
      ]
    },
    usage: {
      title: "Application",
      body: "Apply as desired for a flawless, professional finish."
    },
    professional: false,
    image: "/images/products/eyeshadow-palette.webp",
    wide: {
      src: "/images/products/eyeshadow-palette-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "bouncing-blush-jelly",
    name: "UltraSkinRevive Bouncing Blush Jelly",
    shortName: "Bouncing Blush Jelly",
    line: "makeup",
    price: 45,
    sku: "USR-3032",
    short: "Lightweight gel-cream blush delivering natural, radiant flush.",
    description: "UltraSkinRevive Bouncing Blush Jelly is an innovative gel-cream blush designed to give your cheeks a fresh, youthful glow. Its unique bouncy texture allows for effortless blending, creating a natural, buildable color that adapts to your skin tone. Enriched with hydrating ingredients, this blush keeps the skin soft and moisturized while providing a luminous, dewy finish.",
    features: {
      title: "Key Features",
      items: [
        "Long-lasting formula",
        "Professional quality pigments",
        "Comfortable all-day wear",
        "Suitable for all skin types"
      ]
    },
    usage: {
      title: "Application",
      body: "Apply as desired for a flawless, professional finish."
    },
    professional: false,
    image: "/images/products/bouncing-blush-jelly.webp",
    wide: {
      src: "/images/products/bouncing-blush-jelly-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "classic-black-eyeliner",
    name: "UltraSkinRevive Classic Black Eyeliner",
    shortName: "Classic Black Eyeliner",
    line: "makeup",
    price: 65,
    sku: "USR-3029",
    short: "Bold, intense eyeliner with smooth, precise application and smudge-proof formula.",
    description: "UltraSkinRevive Classic Black Eyeliner is the ultimate tool for creating defined, dramatic eyes. Its smooth, creamy formula glides on effortlessly, delivering rich, intense black color that stays put throughout the day. The precision tip allows for both fine and bold lines, making it ideal for creating everything from subtle day looks to striking cat eyes.",
    features: {
      title: "Key Features",
      items: [
        "Long-lasting formula",
        "Professional quality pigments",
        "Comfortable all-day wear",
        "Suitable for all skin types"
      ]
    },
    usage: {
      title: "Application",
      body: "Apply as desired for a flawless, professional finish."
    },
    professional: false,
    image: "/images/products/classic-black-eyeliner.webp",
    wide: {
      src: "/images/products/classic-black-eyeliner-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "maximizer-long-volume-mascara",
    name: "UltraSkinRevive Maximizer Long & Volume Mascara",
    shortName: "Maximizer Long & Volume Mascara",
    line: "makeup",
    price: 65,
    sku: "USR-3030",
    short: "High-performance mascara delivering dramatic length and volume.",
    description: "UltraSkinRevive Maximizer Long & Volume Mascara is designed to give lashes intense volume and length with every swipe. The innovative formula coats each lash from root to tip, creating a fuller, more defined look without clumping. The precision brush separates and lifts lashes, ensuring a smooth, even application.",
    features: {
      title: "Key Features",
      items: [
        "Long-lasting formula",
        "Professional quality pigments",
        "Comfortable all-day wear",
        "Suitable for all skin types"
      ]
    },
    usage: {
      title: "Application",
      body: "Apply as desired for a flawless, professional finish."
    },
    professional: false,
    image: "/images/products/maximizer-long-volume-mascara.webp",
    wide: {
      src: "/images/products/maximizer-long-volume-mascara-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "hair-and-brow-setting-mascara",
    name: "UltraSkinRevive Hair and Brow Setting Mascara",
    shortName: "Hair and Brow Setting Mascara",
    line: "makeup",
    price: 65,
    sku: "USR-3028",
    short: "Dual-purpose gel to define and set both hair and brows with natural hold.",
    description: "UltraSkinRevive Hair and Brow Setting Mascara is a versatile, lightweight gel that tames, defines, and holds both brows and hair in place. Formulated with a buildable tint, it adds fullness and structure to brows, while offering a natural finish. The gel formula is enriched with nourishing ingredients that promote healthy hair and brow growth.",
    features: {
      title: "Key Features",
      items: [
        "Long-lasting formula",
        "Professional quality pigments",
        "Comfortable all-day wear",
        "Suitable for all skin types"
      ]
    },
    usage: {
      title: "Application",
      body: "Apply as desired for a flawless, professional finish."
    },
    professional: false,
    image: "/images/products/hair-and-brow-setting-mascara.webp",
    wide: {
      src: "/images/products/hair-and-brow-setting-mascara-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "dna-repair-serum",
    name: "UltraSkinRevive DNA Repair Serum",
    shortName: "DNA Repair Serum",
    line: "skin-care",
    price: 125,
    sku: "USR-3014",
    short: "Advanced serum that supports cellular repair and skin renewal.",
    description: "DNA Repair Serum is a premium cosmeceutical designed to protect and restore skin at the cellular level. It enhances repair mechanisms, improves skin resilience, and combats signs of aging. Ideal for daily skincare or post-procedure recovery, it promotes healthier, stronger skin.",
    features: {
      title: "Key Benefits",
      items: [
        "Advanced skincare technology",
        "Visible improvement in skin quality",
        "Suitable for all skin types",
        "Dermatologically tested"
      ]
    },
    usage: {
      title: "How to use",
      body: "Apply to clean skin as directed. For best results, use as part of your daily skincare routine."
    },
    professional: false,
    image: "/images/products/dna-repair-serum.webp",
    wide: {
      src: "/images/products/dna-repair-serum-wide.webp",
      width: 1500,
      height: 1500
    }
  },
  {
    id: "exorenew-complex",
    name: "UltraSkinRevive ExoRenew Complex",
    shortName: "ExoRenew Complex",
    line: "skin-care",
    price: 125,
    sku: "USR-3007",
    short: "A next-level exosome therapy for skin renewal and brightening.",
    description: "UltraSkinRevive ExoRenew Complex is a premium regenerative solution combining exosomes with powerful actives to promote skin renewal. It improves skin tone, texture, and elasticity while supporting cellular regeneration. Designed for advanced aesthetic treatments, ExoRenew delivers visible rejuvenation with long-term skin benefits.",
    features: {
      title: "Key Benefits",
      items: [
        "Advanced skincare technology",
        "Visible improvement in skin quality",
        "Suitable for all skin types",
        "Dermatologically tested"
      ]
    },
    usage: {
      title: "How to use",
      body: "Apply to clean skin as directed. For best results, use as part of your daily skincare routine."
    },
    professional: false,
    image: "/images/products/exorenew-complex.webp",
    wide: {
      src: "/images/products/exorenew-complex-wide.webp",
      width: 1500,
      height: 1500
    }
  },
  {
    id: "nightrepair-cream",
    name: "UltraSkinRevive NightRepair Cream",
    shortName: "NightRepair Cream",
    line: "skin-care",
    price: 85,
    sku: "USR-3016",
    short: "Overnight repair cream for deep skin regeneration.",
    description: "NightRepair Cream works during the skin’s natural renewal cycle to restore moisture, improve elasticity, and reduce signs of fatigue. Its rich yet lightweight formula supports overnight regeneration, leaving the skin smoother, firmer, and visibly refreshed by morning.",
    features: {
      title: "Key Benefits",
      items: [
        "Advanced skincare technology",
        "Visible improvement in skin quality",
        "Suitable for all skin types",
        "Dermatologically tested"
      ]
    },
    usage: {
      title: "How to use",
      body: "Apply to clean skin as directed. For best results, use as part of your daily skincare routine."
    },
    professional: false,
    image: "/images/products/nightrepair-cream.webp",
    wide: {
      src: "/images/products/nightrepair-cream-wide.webp",
      width: 1500,
      height: 1500
    }
  },
  {
    id: "peeling-solution",
    name: "Ultra Skin Peeling Solution",
    shortName: "Peeling Solution",
    line: "skin-care",
    price: 45,
    sku: "USR-3017",
    short: "A peeling solution that exfoliates and removes dead skin cells, revealing a smoother, brighter complexion.",
    description: "A peeling solution is a powerful skincare treatment designed to exfoliate the skin and promote cell turnover. It works by removing dead skin cells from the surface, unclogging pores, and helping to reduce the appearance of fine lines, wrinkles, and hyperpigmentation. Peeling solutions typically contain active ingredients such as alpha hydroxy acids (AHAs), beta hydroxy acids (BHAs), or enzymatic exfoliants, which dissolve the bonds between skin cells. Regular use can improve skin texture, brighten dull skin, and provide a more even complexion.",
    features: {
      title: "Key Benefits",
      items: [
        "Advanced skincare technology",
        "Visible improvement in skin quality",
        "Suitable for all skin types",
        "Dermatologically tested"
      ]
    },
    usage: {
      title: "How to use",
      body: "Apply to clean skin as directed. For best results, use as part of your daily skincare routine."
    },
    professional: false,
    image: "/images/products/peeling-solution.webp",
    wide: {
      src: "/images/products/peeling-solution-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "gel-repair",
    name: "UltraSkinRevive GEL Repair",
    shortName: "GEL Repair",
    line: "skin-care",
    price: 45,
    sku: "USR-3018",
    short: "Soothing and restorative gel designed to repair and regenerate damaged skin.",
    description: "UltraSkinRevive GEL Repair is a specialized skincare product formulated to accelerate the healing process and rejuvenate damaged skin. Infused with active ingredients that support skin regeneration, this repair gel is ideal for calming irritated, sensitive, or post-procedure skin. It helps to reduce inflammation, redness, and discomfort, while enhancing the skin’s natural repair mechanisms. The gel is lightweight, non-greasy, and deeply hydrating.",
    features: {
      title: "Key Benefits",
      items: [
        "Advanced skincare technology",
        "Visible improvement in skin quality",
        "Suitable for all skin types",
        "Dermatologically tested"
      ]
    },
    usage: {
      title: "How to use",
      body: "Apply to clean skin as directed. For best results, use as part of your daily skincare routine."
    },
    professional: false,
    image: "/images/products/gel-repair.webp",
    wide: {
      src: "/images/products/gel-repair-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "ice-soothing-gel",
    name: "UltraSkinRevive ICE Soothing Gel",
    shortName: "ICE Soothing Gel",
    line: "skin-care",
    price: 65,
    sku: "USR-3019",
    short: "Cooling, calming gel that instantly relieves irritated and stressed skin.",
    description: "UltraSkinRevive ICE Soothing Gel is an advanced soothing formula designed to calm, hydrate, and refresh the skin instantly. With its cooling “ICE” effect, this lightweight gel helps reduce redness, irritation, and heat sensations, making it ideal for sensitive skin and post-procedure care. It supports the skin’s natural recovery process while restoring comfort and balance.",
    features: {
      title: "Key Benefits",
      items: [
        "Advanced skincare technology",
        "Visible improvement in skin quality",
        "Suitable for all skin types",
        "Dermatologically tested"
      ]
    },
    usage: {
      title: "How to use",
      body: "Apply to clean skin as directed. For best results, use as part of your daily skincare routine."
    },
    professional: false,
    image: "/images/products/ice-soothing-gel.webp",
    wide: {
      src: "/images/products/ice-soothing-gel-wide.webp",
      width: 1408,
      height: 768
    }
  },
  {
    id: "eye-neck-cream",
    name: "UltraSkinRevive Eye & Neck Cream",
    shortName: "Eye & Neck Cream",
    line: "skin-care",
    price: 65,
    sku: "USR-3020",
    short: "Luxurious cream designed to hydrate and rejuvenate delicate eye and neck areas.",
    description: "UltraSkinRevive Eye & Neck Cream combines advanced skincare science with luxurious ingredients to target the delicate areas around the eyes and neck. This rich, nourishing cream provides intense hydration while firming and smoothing the skin to reduce the appearance of fine lines, wrinkles, and sagging. Its gentle yet effective formula ensures the skin remains nourished and revitalized.",
    features: {
      title: "Key Benefits",
      items: [
        "Advanced skincare technology",
        "Visible improvement in skin quality",
        "Suitable for all skin types",
        "Dermatologically tested"
      ]
    },
    usage: {
      title: "How to use",
      body: "Apply to clean skin as directed. For best results, use as part of your daily skincare routine."
    },
    professional: false,
    image: "/images/products/eye-neck-cream.webp",
    wide: {
      src: "/images/products/eye-neck-cream-wide.webp",
      width: 1408,
      height: 768
    }
  }
];
