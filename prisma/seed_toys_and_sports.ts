import { prisma } from "../src/config/prisma";

interface ProductSeedItem {
  title: string;
  sku: string;
  slug: string;
  shortDescription: string;
  descriptionHtml: string;
  stockQuantity: number;
  categorySearch: string;
  regularPrice: number;
  salePrice: number;
  flashSalePrice: number;
  images: string[];
  rating: number;
  reviewsCount: number;
  unitsSold: number;
  reviewSnippet: string;
  attributes: Record<string, any>;
}

const productsToSeed: ProductSeedItem[] = [
  // =========================================================================
  // TOYS & GAMES (5 Products)
  // =========================================================================

  // 1. 4WD High-Speed Off-Road Stunt RC Monster Truck
  {
    title: "৪-হুইল ড্রাইভ হাই-স্পিড অফ-রোড স্টান্ট আরসি মনস্টার কার (রিচার্জেবল) | 4WD RC Monster Car",
    sku: "TOY-RC-MNSTR-4WD-RED",
    slug: "4wd-off-road-monster-stunt-rc-car-rechargeable",
    shortDescription:
      "২.৪ গিগাহার্টজ অ্যান্টি-জ্যামিং রিমোট কন্ট্রোল, ৫০ মিটার রেঞ্জ, ৩৬০ ডিগ্রি স্টান্ট স্পিন এবং ইন্ডিপেন্ডেন্ট শক অ্যাবজরভার সহ হাই-স্পিড রিচার্জেবল অফ-রোড আরসি কার।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">৪WD স্টান্ট আরসি মনস্টার ট্রাক বিবরণ:</h3>
  <p>
    বাচ্চাদের বিনোদন ও অ্যাডভেঞ্চার গেমের জন্য তৈরি এই <strong>4WD High-Speed RC Monster Truck</strong>। এর শক্তিশালী ডুয়েল মোটর এবং অ্যান্টি-স্কিড হেভি-ডিউটি রাবার টায়ার ঘাস, বালু, পাথর ও অসমতল মেঝেতে সহজেই দ্রুত গতিতে চলতে পারে।
  </p>
  <div class="my-4 rounded-xl bg-red-50/70 p-4 border border-red-200">
    <h4 class="font-bold text-red-900 text-sm mb-1">গাড়ির বিশেষ প্রযুক্তিগত বৈশিষ্ট্য:</h4>
    <ul class="list-disc pl-5 text-xs text-red-800 space-y-1">
      <li><strong>ড্রাইভ সিস্টেম:</strong> ৪-হুইল ড্রাইভ (4WD) অল-টেরেইন পাওয়ার</li>
      <li><strong>রিমোট ফ্রিকোয়েন্সি:</strong> 2.4 GHz লং রেঞ্জ (কোনো সিগন্যাল ইন্টারফেয়ারেন্স নেই)</li>
      <li><strong>ব্যাটারি:</strong> 1200mAh রিচার্জেবল লিথিয়াম ব্যাটারি (USB চার্জিং কেবল সহ)</li>
      <li><strong>স্টান্ট ক্ষমতা:</strong> ৩৬০ ডিগ্রি রোটেশন, ডাবল সাইডেড ফ্লিপ এবং আপরাইট রোলিং</li>
      <li><strong>মেটেরিয়াল:</strong> প্রিমিয়াম নন-টক্সিক ড্রপ-রেজিস্ট্যান্ট ABS প্লাস্টিক ফ্রেম</li>
    </ul>
  </div>
</div>
`,
    stockQuantity: 45,
    categorySearch: "Remote Control Cars & Drones",
    regularPrice: 2800,
    salePrice: 2250,
    flashSalePrice: 1990,
    images: [
      "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80",
    ],
    rating: 4.9,
    reviewsCount: 142,
    unitsSold: 480,
    reviewSnippet: "গাড়িটির স্পিড আর কন্ট্রোল খুবই ভালো! ব্যাটারি ব্যাকআপ প্রায় ২৫ মিনিট চলে।",
    attributes: {
      toyDiscipline: "Electronic & Remote Control / ইলেকট্রনিক খেলনা",
      ageGroup: "5 Years and Above (৫ বছর বা তদূর্ধ্ব)",
      batteryType: "1200mAh USB Rechargeable Li-ion Battery",
      remoteControlRange: "Up to 50 Meters / 2.4GHz Wireless",
      material: "Non-Toxic High Durability ABS Plastic + Rubber Tires",
      warranty: "7 Days Free Replacement Guarantee",
      countryOfOrigin: "China",
      customSpecs: [
        { id: "spec_1", label: "ড্রাইভ মেকানিজম", value: "4-Wheel Independent Shock Absorber" },
        { id: "spec_2", label: "চার্জিং সময়", value: "90 Minutes USB Fast Charge" },
        { id: "spec_3", label: "রিমোট ব্যাটারি", value: "2 x 1.5V AA Batteries (Included)" },
      ],
    },
  },

  // 2. Creative 500+ Pcs DIY Building Blocks Set
  {
    title: "বাচ্চাদের ব্রেন ডেভেলপিং ক্লাসিক কালারফুল বিল্ডিং ব্লক সেট (৫০০+ পিস) | DIY Building Blocks",
    sku: "TOY-BLK-DIY-500PCS",
    slug: "creative-diy-educational-building-blocks-500pcs-set",
    shortDescription:
      "৫০০+ রঙিন নন-টক্সিক এবিএস ব্লক, ক্যারি হ্যান্ডেল স্টোরেজ বক্স এবং ক্রিয়েটিভ আইডিয়া বুকলেট সহ বাচ্চাদের সৃজনশীলতা ও বুদ্ধিমত্তা বিকাশের সেরা বিল্ডিং ব্লক সেট।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">৫০০+ পিসেস ক্রিয়েটিভ বিল্ডিং ব্লক বিবরণ:</h3>
  <p>
    বাচ্চাদের মোবাইল স্ক্রিন থেকে দূরে রেখে মনোযোগ, বুদ্ধিমত্তা ও সৃজনশীলতা বৃদ্ধির জন্য <strong>Educational DIY Building Blocks</strong> আদর্শ। এতে রয়েছে বিভিন্ন আকার ও উজ্জ্বল রঙের ৫০০টিরও বেশি ব্লক যা দিয়ে বাড়ি, গাড়ি, জাহাজ, রোবট ও পশু-পাখির মডেল তৈরি করা যায়।
  </p>
  <div class="my-4 rounded-xl bg-amber-50/70 p-4 border border-amber-200">
    <h4 class="font-bold text-amber-900 text-sm mb-1">বিল্ডিং ব্লক সেটের সুবিধাসমূহ:</h4>
    <ul class="list-disc pl-5 text-xs text-amber-800 space-y-1">
      <li><strong>পিস সংখ্যা:</strong> ৫০০টিরও বেশি মসৃণ ও প্রিমিয়াম লক-ফিট ব্লক</li>
      <li><strong>নিরাপত্তা:</strong> ১০০% বিপিএ-মুক্ত ও নন-টক্সিক ফুড গ্রেড ABS প্লাস্টিক</li>
      <li><strong>সহজ সংরক্ষণ:</strong> সাথে রয়েছে ঢাকনা ও হ্যান্ডেল সহ মজবুত প্লাস্টিক স্টোরেজ বক্স</li>
      <li><strong>আইডিয়া গাইড:</strong> সহজে তৈরি করার জন্য কালারফুল পিকচার ম্যানুয়াল</li>
      <li><strong>বয়সসীমা:</strong> ৩ থেকে ১০ বছর বয়সী ছেলে ও মেয়ে শিশুদের জন্য উপযুক্ত</li>
    </ul>
  </div>
</div>
`,
    stockQuantity: 65,
    categorySearch: "Building Blocks",
    regularPrice: 1850,
    salePrice: 1450,
    flashSalePrice: 1299,
    images: [
      "https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=800&q=80",
    ],
    rating: 4.8,
    reviewsCount: 96,
    unitsSold: 350,
    reviewSnippet: "ব্লকগুলোর কোয়ালিটি খুব মসৃণ, ধারালো কোণ নেই। বাচ্চারা ঘণ্টার পর ঘণ্টা খেলছে।",
    attributes: {
      toyDiscipline: "Building & Construction / ক্রিয়েটিভ ব্লক",
      ageGroup: "3 - 10 Years (৩-১০ বছর বয়সী শিশু)",
      piecesCount: "500+ Assorted Colorful Interlocking Pieces",
      material: "BPA-Free Non-Toxic High Impact ABS Plastic",
      storageType: "Heavy-Duty Plastic Storage Bucket with Lock Handle",
      warranty: "100% Quality Assurance Guarantee",
      countryOfOrigin: "China",
      customSpecs: [
        { id: "spec_1", label: "সার্টিফিকেশন", value: "EN71 / ASTM Child Safety Certified" },
        { id: "spec_2", label: "ব্লক সাইজ", value: "Standard Classic & Medium Interlocking Bricks" },
        { id: "spec_3", label: "উপহার অনুষঙ্গ", value: "Color Step-by-Step Idea Booklet Included" },
      ],
    },
  },

  // 3. 12-in-1 Solar Powered STEM Robot Science Kit
  {
    title: "১২-ইন-১ সোলার চালিত শিক্ষণীয় রোবট সায়েন্স কিট (স্টেম খেলনা) | 12-in-1 Solar Robot Kit",
    sku: "TOY-STM-SOLAR-12IN1",
    slug: "12-in-1-solar-powered-educational-stem-robot-kit",
    shortDescription:
      "সূর্যালোক ও ব্যাটারি চালিত ১২ টি ভিন্ন মডেলের মুভিং রোবট, গিয়ার ও মেকানিকাল অ্যাসেম্বলি সহ বিজ্ঞানের মূলনীতি শেখার প্রিমিয়াম এডুকেশনাল স্টেম কিট।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">১২-ইন-১ সোলার রোবট সায়েন্স কিট বিবরণ:</h3>
  <p>
    ভবিষ্যৎ প্রজন্মের জন্য রোবোটিক্স, মেকানিকাল ইঞ্জিনিয়ারিং ও রিনিউয়েবল সোলার এনার্জির হাতে-কলমে শিক্ষা দিতে <strong>12-in-1 Solar Robot Kit</strong> অতুলনীয়। কোনো আঠা বা ঝালাই ছাড়াই বাচ্চারা নিজের হাতে ১২ ধরণের রোবট তৈরি করতে পারবে যা সরাসরি সূর্যের আলোতে হেঁটে বা সাঁতার কেটে চলে!
  </p>
  <div class="my-4 rounded-xl bg-emerald-50/70 p-4 border border-emerald-200">
    <h4 class="font-bold text-emerald-900 text-sm mb-1">রোবট কিটের মূল বৈশিষ্ট্যসমূহ:</h4>
    <ul class="list-disc pl-5 text-xs text-emerald-800 space-y-1">
      <li><strong>পাওয়ার সোর্স:</strong> আধুনিক সোলার প্যানেল (সরাসরি রোদে চলে) + ইনডোর ব্যাটারি অপশন</li>
      <li><strong>১২টি রোবট মডেল:</strong> অটো-বট, সার্ফ-বট, রোভার, ক্র্যাব-বট, বিটল, কোয়াড্রো-বট ইত্যাদি</li>
      <li><strong>দক্ষতা উন্নয়ন:</strong> সমস্যা সমাধানের দক্ষতা, লজিক্যাল চিন্তাভাবনা ও হাত-চোখের সমন্বয়</li>
      <li><strong>মেটেরিয়াল:</strong> টেকসই পরিবেশবান্ধব প্রিমিয়াম ABS কম্পোনেন্টস</li>
    </ul>
  </div>
</div>
`,
    stockQuantity: 40,
    categorySearch: "STEM Toys (Science, Technology, Engineering, Math)",
    regularPrice: 2400,
    salePrice: 1850,
    flashSalePrice: 1650,
    images: [
      "https://images.unsplash.com/photo-1535378620166-273708d44e4c?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80",
    ],
    rating: 4.9,
    reviewsCount: 78,
    unitsSold: 220,
    reviewSnippet: "বাচ্চাদের বিজ্ঞানের প্রতি আগ্রহ বাড়াতে দারুন জিনিস। রোদে রাখলেই রোবট নিজে নিজে হাঁটে!",
    attributes: {
      toyDiscipline: "Educational & STEM / বিজ্ঞান ও রোবোটিক্স",
      ageGroup: "8 Years and Above (৮ বছর বা তদূর্ধ্ব)",
      powerSource: "Direct Solar Panel + Optional AAA Battery",
      assemblyType: "Snap-Fit DIY Gear & Motor System",
      material: "Eco-friendly Durable ABS Polymers",
      warranty: "Replacement Guarantee for Missing or Defective Parts",
      countryOfOrigin: "China",
      customSpecs: [
        { id: "spec_1", label: "মডেল সংখ্যা", value: "12 Different Land & Water Moving Robots" },
        { id: "spec_2", label: "গিয়ারবক্স", value: "Precision Mechanical Transparent Gear System" },
        { id: "spec_3", label: "ম্যানুয়াল", value: "Detailed Illustrated Guide Book Included" },
      ],
    },
  },

  // 4. Championship 32-Inch Waterproof Carrom Board Set
  {
    title: "৩২ ইঞ্চি ওয়াটারপ্রুফ চ্যাম্পিয়নশিপ ক্যারম বোর্ড সেট (স্ট্রাইকার ও ঘুঁটি সহ) | 32-Inch Carrom Board Set",
    sku: "TOY-INDR-CARROM-32IN",
    slug: "championship-32-inch-waterproof-smooth-carrom-board-set",
    shortDescription:
      "৩২x৩২ ইঞ্চি অফিসিয়াল টুর্নামেন্ট সাইজ, ৩ ইঞ্চি পুরু ভারী মেহগনি উডেন ফ্রেম, ওয়াটারপ্রুফ গ্লাস-স্মুথ সারফেস, প্রিমিয়াম স্ট্রাইকার, ঘুঁটি ও বোরিক পাউডার সহ কমপ্লিট ক্যারম সেট।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">৩২ ইঞ্চি চ্যাম্পিয়নশিপ ক্যারম বোর্ড বিবরণ:</h3>
  <p>
    পারিবারিক আড্ডা ও টুর্নামেন্ট লেভেল খেলার জন্য <strong>Championship 32-Inch Carrom Board</strong> সর্বোচ্চ মানের। এর প্রিমিয়াম ইংলিশ ওয়াটারপ্রুফ প্লাইউড সারফেস এবং খাঁটি মেহগনি কাঠের তৈরি ভারী বর্ডার নিশ্চিত করে অবিশ্বাস্য রিবাউন্ড ও নিখুঁত স্মুথ মুভমেন্ট।
  </p>
  <div class="my-4 rounded-xl bg-yellow-50/70 p-4 border border-yellow-200">
    <h4 class="font-bold text-yellow-900 text-sm mb-1">ক্যারম বোর্ড প্যাকেজের ভেতর যা যা পাচ্ছেন:</h4>
    <ul class="list-disc pl-5 text-xs text-yellow-800 space-y-1">
      <li><strong>বোর্ড সাইজ:</strong> ৩২ x ৩২ ইঞ্চি ফুল সাইজ (খেলার স্থান ২৯ x ২৯ ইঞ্চি)</li>
      <li><strong>বর্ডার থিকনেস:</strong> ৩ ইঞ্চি পুরু প্রিমিয়াম ফিনিশড সলিড উড</li>
      <li><strong>সারফেস:</strong> ওয়াটার রেজিস্ট্যান্ট গ্লাস স্মুথ হাই-গ্লস ল্যামিনেশন</li>
      <li><strong>ফ্রি উপহার:</strong> ১টি প্রিমিয়াম হেভি স্ট্রাইকার + ২৪টি রেগুলেশন উডেন ঘুঁটি + ১ কৌটা বোরিক ক্যারম পাউডার</li>
      <li><strong>পকেট নেট:</strong> উল ও নাইলন বোনা টেকসই পকেট</li>
    </ul>
  </div>
</div>
`,
    stockQuantity: 30,
    categorySearch: "Carrom Board",
    regularPrice: 3600,
    salePrice: 2950,
    flashSalePrice: 2699,
    images: [
      "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1606167668584-78701c57f13d?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80",
    ],
    rating: 4.8,
    reviewsCount: 114,
    unitsSold: 390,
    reviewSnippet: "বোর্ডের রিবাউন্ড চমৎকার! সারফেস এত স্মুথ যে স্ট্রাইকার এক ঘায়ে চার কোণায় ঘুরে আসে।",
    attributes: {
      toyDiscipline: "Indoor Games / ইনডোর বোর্ড গেম",
      ageGroup: "All Age Groups (পরিবারের সবার জন্য)",
      boardDimensions: "32 x 32 Inch (Playing Area 29 x 29 Inch)",
      borderWood: "3-Inch Solid Seasoned Hardwood Border",
      surfaceType: "Waterproof Ultra-Smooth Gloss Plywood Surface",
      warranty: "1 Year Wood Bending & Cracking Guarantee",
      countryOfOrigin: "Bangladesh",
      customSpecs: [
        { id: "spec_1", label: "স্ট্রাইকার", value: "1 x 15g Tournament Grade Heavy Striker Included" },
        { id: "spec_2", label: "ঘুঁটি সেট", value: "24 x Smooth Finished Boxwood Carrom Men" },
        { id: "spec_3", label: "পাউডার", value: "1 x High-Speed Carrom Surface Glaze Powder Bottle" },
      ],
    },
  },

  // 5. Talking & Dancing Cactus Musical Baby Toy
  {
    title: "রিচার্জেবল টকিং অ্যান্ড ড্যান্সিং ক্যাকটাস মিউজিক্যাল বেবি টয় | Dancing Talking Cactus Toy",
    sku: "TOY-BBY-TALK-CACTUS",
    slug: "rechargeable-dancing-talking-cactus-musical-baby-toy",
    shortDescription:
      "ইউএসবি রিচার্জেবল, কথা নকল করার মজার ভয়েস রেকর্ডার, ১২০টি গান, রঙিন এলইডি লাইটিং এবং প্রিমিয়াম সফট প্লাশ ফ্যাব্রিক সহ ছোট বাচ্চাদের জনপ্রিয় ড্যান্সিং ক্যাকটাস খেলনা।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">ড্যান্সিং টকিং ক্যাকটাস খেলনা বিবরণ:</h3>
  <p>
    বাচ্চাদের মুখে হাসি ফোটাতে এবং কথা শেখার আগ্রহ তৈরি করতে <strong>Talking & Dancing Cactus Toy</strong> এক অনবদ্য আকর্ষণ। আপনি যা বলবেন, এটি হাসিমুখে হুবহু সেই কথা নকল করে মিষ্টি কণ্ঠে রিপিট করবে এবং গানের তালে তালে রঙিন আলো জ্বালিয়ে নাচবে।
  </p>
  <div class="my-4 rounded-xl bg-purple-50/70 p-4 border border-purple-200">
    <h4 class="font-bold text-purple-900 text-sm mb-1">ক্যাকটাস টয়ের আকর্ষণীয় ফিচারসমূহ:</h4>
    <ul class="list-disc pl-5 text-xs text-purple-800 space-y-1">
      <li><strong>ভয়েস রিপিটেশন:</strong> যেকোনো শব্দ, কথা ও হাসি কয়েক সেকেন্ডের মধ্যে মজার টোনে হুবহু রেকর্ড ও রিপ্লে করে</li>
      <li><strong>১২০টি গান:</strong> জনপ্রিয় শিশুতোষ গান ও রিদমিক টিউন প্রি-লোডেড</li>
      <li><strong>রিচার্জেবল:</strong> কোনো ব্যাটারি কেনার ঝামেলা নেই, USB দিয়ে সহজেই চার্জ করা যায়</li>
      <li><strong>মেটেরিয়াল:</strong> অত্যন্ত নরম সফট নিটেড প্লাশ ক্লথ, যা শিশুদের কোমল ত্বকের জন্য সম্পূর্ণ নিরাপদ</li>
      <li><strong>এলইডি ইফেক্ট:</strong> নাচের সাথে সাথে বডিতে মাল্টিকালার এলইডি লাইট গ্লো করে</li>
    </ul>
  </div>
</div>
`,
    stockQuantity: 95,
    categorySearch: "Baby Musical Toys",
    regularPrice: 1150,
    salePrice: 850,
    flashSalePrice: 720,
    images: [
      "https://images.unsplash.com/photo-1558877385-81a1c7e67d72?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80",
    ],
    rating: 4.8,
    reviewsCount: 165,
    unitsSold: 640,
    reviewSnippet: "বাচ্চা এটা দেখে খুব আনন্দ পায়! কথা সুন্দরভাবে নকল করে আর চার্জ অনেকক্ষণ থাকে।",
    attributes: {
      toyDiscipline: "Baby & Toddler / মিউজিক্যাল টয়",
      ageGroup: "0 - 5 Years (নবজাতক ও ছোট শিশুদের জন্য)",
      batteryType: "Built-in Lithium Rechargeable Battery (USB Cable Included)",
      material: "Ultra-Soft Knitted Plush Cloth + High Elasticity PP Cotton",
      audioFeatures: "Voice Mimicking Recorder + 120 Melodious Songs",
      warranty: "7 Days Free Replacement Guarantee",
      countryOfOrigin: "China",
      customSpecs: [
        { id: "spec_1", label: "উচ্চতা", value: "32 cm (12.6 Inch Lightweight Plush)" },
        { id: "spec_2", label: "লাইটিং", value: "Rhythmic Multi-Color LED Body Lights" },
        { id: "spec_3", label: "চার্জিং পোর্ট", value: "Standard USB Charging Port" },
      ],
    },
  },

  // =========================================================================
  // SPORTS & FITNESS (2 Additional Products to make 8 total sports products)
  // =========================================================================

  // 6. Kookaburra Turf Regulation Leather Cricket Balls (Box of 6)
  {
    title: "কুকাবুরা টার্ফ রেগুলেশন ফোর-পিস লেদার ক্রিকেট বল (৬ টির বক্স) | Kookaburra Leather Ball Box of 6",
    sku: "SPT-KKB-BALL-4PC-PK6",
    slug: "kookaburra-turf-regulation-4piece-leather-cricket-balls-pack-of-6",
    shortDescription:
      "অ্যালুম ট্যানড প্রিমিয়াম ইংলিশ ফার্স্ট-গ্রেড লেদার, ফোর-পিস নিখুঁত হ্যান্ড-স্টিচড সিম এবং কর্ক কোর সহ ৬০ ওভার স্থায়ী আন্তর্জাতিক মানের ৬টি লেদার ক্রিকেট বলের বক্স।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">কুকাবুরা টার্ফ ফোর-পিস লেদার ক্রিকেট বল বিবরণ:</h3>
  <p>
    <strong>Kookaburra Turf Cricket Ball</strong> বিশ্বের যেকোনো ক্রিকেট টুর্নামেন্ট ও ফার্স্ট-ক্লাস ম্যাচের শীর্ষ পছন্দ। এর বিশেষ অ্যালুম-ট্যানড ফিনিশ বলের নিখুঁত সুইং, সিম ও দীর্ঘস্থায়ী শাইন ধরে রাখে।
  </p>
  <div class="my-4 rounded-xl bg-orange-50/70 p-4 border border-orange-200">
    <h4 class="font-bold text-orange-900 text-sm mb-1">বল বক্সের স্পেসিফিকেশন:</h4>
    <ul class="list-disc pl-5 text-xs text-orange-800 space-y-1">
      <li><strong>প্যাকেজ:</strong> ৬টি অফিসিয়াল রেড ম্যাচ বলের সম্পূর্ণ বক্স</li>
      <li><strong>লেদার:</strong> প্রিমিয়াম ফোর-পিস সিলেকশন গ্রেড অ্যালুম ট্যানড কাওহাইড লেদার</li>
      <li><strong>ওজন:</strong> ১৫৬ গ্রাম স্ট্যান্ডার্ড রেগুলেশন ওজন প্রতি বল</li>
      <li><strong>সিম:</strong> ৭৬-৭৮টি নিখুঁত হ্যান্ড-স্টিচড সোজা সিম</li>
      <li><strong>স্থায়িত্ব:</strong> ৫০-৬০ ওভারের পূর্ণ ওয়ানডে বা টুর্নামেন্ট ম্যাচে নিখুঁত সেপ বজায় রাখে</li>
    </ul>
  </div>
</div>
`,
    stockQuantity: 40,
    categorySearch: "Sports Accessories",
    regularPrice: 4200,
    salePrice: 3500,
    flashSalePrice: 3199,
    images: [
      "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1531415074868-036b1c5f53ec?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1624526267942-ab0ff8a3e972?auto=format&fit=crop&w=800&q=80",
    ],
    rating: 4.9,
    reviewsCount: 52,
    unitsSold: 210,
    reviewSnippet: "লেদারের কোয়ালিটি অসাধারণ। সিম খুব স্পষ্ট আর ২০ ওভার পরেও বলের শাইন নষ্ট হয় না।",
    attributes: {
      sportDiscipline: "Cricket / ক্রিকেট",
      equipmentType: "Cricket Leather Ball / লেদার ক্রিকেট বল",
      brand: "Kookaburra",
      modelName: "Turf Regulation 4-Piece Red Ball",
      sizeAgeGroup: "Standard Mens Match Size (156g)",
      materialWoodType: "Alum-Tanned 4-Piece English Leather (ক্রিকেট বল)",
      weightBalance: "156 grams per ball (ICC Regulation)",
      tournamentApproval: "ICC Standard Match Grade",
      warranty: "Shape Guarantee for 50+ Overs",
      countryOfOrigin: "Australia / India",
      customSpecs: [
        { id: "spec_1", label: "প্যাক সাইজ", value: "Box of 6 Red Match Balls" },
        { id: "spec_2", label: "সিম কনস্ট্রাকশন", value: "Hand-Stitched 4-Piece Seam" },
        { id: "spec_3", label: "কোর মেটেরিয়াল", value: "High-Density Molded Cork & Rubber Core" },
      ],
    },
  },

  // 7. Spalding NBA Gold Composite Leather Basketball (Size 7)
  {
    title: "স্পল্ডিং এনবিএ গোল্ড কম্পোজিট লেদার অফিসিয়াল ম্যাচ বাস্কেটবল - সাইজ ৭ | Spalding NBA Basketball",
    sku: "SPT-SPL-NBA-GLD-SZ7",
    slug: "spalding-nba-gold-composite-leather-official-basketball-size7",
    shortDescription:
      "প্রিমিয়াম কম্পোজিট লেদার, ডিপ চ্যানেল গ্রুভস, চমৎকার গ্রিপ কন্ট্রোল এবং ইনডোর ও আউটডোর উভয় কোর্টের জন্য পারফেক্ট অফিসিয়াল সাইজ ৭ বাস্কেটবল।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">স্পল্ডিং এনবিএ বাস্কেটবল বিবরণ:</h3>
  <p>
    বিশ্ববিখ্যাত <strong>Spalding NBA Gold Series</strong> বাস্কেটবল খেলোয়াড়দের কাছে অন্যতম সেরা ভরসা। এর হাই-ট্যাক কম্পোজিট লেদার সারফেস ও পেবল টেক্সচার ঘাম বা আর্দ্রতাতেও নিখুঁত হ্যান্ডলিং ও শ্যুটিং অ্যাকিউরেসি নিশ্চিত করে।
  </p>
  <div class="my-4 rounded-xl bg-orange-50/70 p-4 border border-orange-200">
    <h4 class="font-bold text-orange-900 text-sm mb-1">বাস্কেটবলের মূল বৈশিষ্ট্যসমূহ:</h4>
    <ul class="list-disc pl-5 text-xs text-orange-800 space-y-1">
      <li><strong>সাইজ:</strong> সাইজ ৭ অফিসিয়াল মেনস বাস্কেটবল (২৯.৫ ইঞ্চি সারকামফারেন্স)</li>
      <li><strong>মেটেরিয়াল:</strong> প্রিমিয়াম ইনডোর/আউটডোর কম্পোজিট টেক্সচার্ড লেদার</li>
      <li><strong>গ্রিপ:</strong> ডিপ চ্যানেল ডিজাইন যা ফিঙ্গারটিপ ট্রিপলিং ও বাউন্স কন্ট্রোল সহজ করে</li>
      <li><strong>ব্লাডার:</strong> বাউটিল রাবার ব্লাডার যা দীর্ঘ সময় এয়ার প্রেশার নিখুঁত রাখে</li>
      <li><strong>কোর্ট উপযুক্ততা:</strong> উডেন কোর্ট, কংক্রিট ও অ্যাসফল্ট যেকোনো সারফেসে খেলার উপযোগী</li>
    </ul>
  </div>
</div>
`,
    stockQuantity: 35,
    categorySearch: "Sports Accessories",
    regularPrice: 3200,
    salePrice: 2650,
    flashSalePrice: 2390,
    images: [
      "https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=800&q=80",
    ],
    rating: 4.8,
    reviewsCount: 46,
    unitsSold: 180,
    reviewSnippet: "গ্রিপটা অসাধারণ! আউটডোর সিমেন্ট কোর্টে খেললেও লেদার ক্ষয়ে যায় না।",
    attributes: {
      sportDiscipline: "Basketball / বাস্কেটবল",
      equipmentType: "Basketball / বাস্কেটবল",
      brand: "Spalding",
      modelName: "NBA Gold Indoor/Outdoor Composite Leather",
      sizeAgeGroup: "Size 7 (Official Mens 29.5 Inch)",
      materialWoodType: "Premium Composite Leather (বাস্কেটবল)",
      weightBalance: "567 - 650 grams (Official NBA Weight)",
      tournamentApproval: "NBA Official Standard Ball",
      warranty: "1 Year Air Retention & Shape Warranty",
      countryOfOrigin: "USA / Thailand",
      customSpecs: [
        { id: "spec_1", label: "চ্যানেল ডিজাইন", value: "Deep Channel Grooves for Shooter's Grip" },
        { id: "spec_2", label: "কোর্ট টাইপ", value: "All-Surface (Indoor Hardwood & Outdoor Concrete)" },
        { id: "spec_3", label: "এয়ার ব্লাডার", value: "100% Butyl Bladder for Long Air Retention" },
      ],
    },
  },
];

async function main() {
  console.log("🌱 Starting Seeding Toys & Sports Products...");

  const vendor = await prisma.vendor.findFirst();
  if (!vendor) {
    throw new Error("No vendor found in the database. Please register a vendor first.");
  }
  console.log(`👤 Using Vendor: ${vendor.storeName} (${vendor.id})`);

  const allCategories = await prisma.category.findMany();

  const flashSaleStart = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const flashSaleEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const newArrivalStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const newArrivalEnd = new Date(Date.now() + 45 * 24 * 60 * 60 * 1000);

  for (let i = 0; i < productsToSeed.length; i++) {
    const item = productsToSeed[i];

    let targetCat = allCategories.find(
      (c) =>
        c.name.toLowerCase() === item.categorySearch.toLowerCase() ||
        c.slug.toLowerCase().includes(item.categorySearch.toLowerCase())
    );

    if (!targetCat) {
      targetCat = allCategories.find(
        (c) =>
          c.name.toLowerCase().includes(item.categorySearch.toLowerCase().split(" ")[0]) ||
          c.slug.toLowerCase().includes(item.categorySearch.toLowerCase().split(" ")[0])
      );
    }

    if (!targetCat) {
      targetCat = allCategories.find((c) => c.name.toLowerCase().includes("toy") || c.name.toLowerCase().includes("sport"));
    }

    if (!targetCat) {
      throw new Error(`Category not found for: ${item.categorySearch}`);
    }

    const finalCategoryId = targetCat.id;
    console.log(`📦 Seeding "${item.title.substring(0, 40)}..." into [${targetCat.name}]`);

    const existing = await prisma.product.findFirst({
      where: {
        OR: [{ sku: item.sku }, { slug: item.slug }],
      },
    });

    if (existing) {
      console.log(`🔄 Updating existing product: ${item.title}`);
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          title: item.title,
          shortDescription: item.shortDescription,
          description: item.descriptionHtml.trim(),
          stockQuantity: item.stockQuantity,
          images: item.images,
          categoryId: finalCategoryId,
          attributes: item.attributes as any,
          pricing: {
            upsert: {
              create: {
                customerRegularPrice: item.regularPrice,
                customerSalePrice: item.salePrice,
                sellerRegularPrice: Math.round(item.regularPrice * 0.85),
                sellerSalePrice: Math.round(item.salePrice * 0.85),
                affiliateCommissionType: "PERCENTAGE",
                affiliateCommissionValue: 5,
              },
              update: {
                customerRegularPrice: item.regularPrice,
                customerSalePrice: item.salePrice,
                sellerRegularPrice: Math.round(item.regularPrice * 0.85),
                sellerSalePrice: Math.round(item.salePrice * 0.85),
              },
            },
          },
          flashSaleAttribute: {
            upsert: {
              create: {
                flashSalePrice: item.flashSalePrice,
                flashSaleStock: Math.round(item.stockQuantity * 0.5),
                soldCount: Math.round(item.unitsSold * 0.3),
                startTime: flashSaleStart,
                endTime: flashSaleEnd,
                discountBadge: "Hot Deal",
              },
              update: {
                flashSalePrice: item.flashSalePrice,
                startTime: flashSaleStart,
                endTime: flashSaleEnd,
              },
            },
          },
          topRatedAttribute: {
            upsert: {
              create: {
                averageRating: item.rating,
                totalReviews: item.reviewsCount,
                reviewSnippet: item.reviewSnippet,
              },
              update: {
                averageRating: item.rating,
                totalReviews: item.reviewsCount,
                reviewSnippet: item.reviewSnippet,
              },
            },
          },
          topSellerAttribute: {
            upsert: {
              create: {
                unitsSold: item.unitsSold,
                salesBadge: "Top Pick",
                isExpressEligible: true,
              },
              update: {
                unitsSold: item.unitsSold,
                salesBadge: "Top Pick",
              },
            },
          },
          featuredAttribute: {
            upsert: {
              create: {
                featuredBadgeText: "সেরা বাছাই",
                bannerImage: item.images[0],
                displayOrder: i + 1,
              },
              update: {
                featuredBadgeText: "সেরা বাছাই",
                bannerImage: item.images[0],
                displayOrder: i + 1,
              },
            },
          },
          newArrivalAttribute: {
            upsert: {
              create: {
                badgeText: "New Arrival",
                displayOrder: i + 1,
                startDate: newArrivalStart,
                endDate: newArrivalEnd,
              },
              update: {
                badgeText: "New Arrival",
                startDate: newArrivalStart,
                endDate: newArrivalEnd,
              },
            },
          },
        },
      });
      console.log(`✅ Updated: ${item.title}`);
    } else {
      console.log(`✨ Creating product: ${item.title}`);
      const newProduct = await prisma.product.create({
        data: {
          title: item.title,
          sku: item.sku,
          slug: item.slug,
          shortDescription: item.shortDescription,
          description: item.descriptionHtml.trim(),
          stockQuantity: item.stockQuantity,
          images: item.images,
          categoryId: finalCategoryId,
          vendorId: vendor.id,
          attributes: item.attributes as any,
          pricing: {
            create: {
              customerRegularPrice: item.regularPrice,
              customerSalePrice: item.salePrice,
              sellerRegularPrice: Math.round(item.regularPrice * 0.85),
              sellerSalePrice: Math.round(item.salePrice * 0.85),
              affiliateCommissionType: "PERCENTAGE",
              affiliateCommissionValue: 5,
            },
          },
          flashSaleAttribute: {
            create: {
              flashSalePrice: item.flashSalePrice,
              flashSaleStock: Math.round(item.stockQuantity * 0.5),
              soldCount: Math.round(item.unitsSold * 0.3),
              startTime: flashSaleStart,
              endTime: flashSaleEnd,
              discountBadge: "Hot Deal",
            },
          },
          topRatedAttribute: {
            create: {
              averageRating: item.rating,
              totalReviews: item.reviewsCount,
              reviewSnippet: item.reviewSnippet,
            },
          },
          topSellerAttribute: {
            create: {
              unitsSold: item.unitsSold,
              salesBadge: "Top Pick",
              isExpressEligible: true,
            },
          },
          featuredAttribute: {
            create: {
              featuredBadgeText: "সেরা বাছাই",
              bannerImage: item.images[0],
              displayOrder: i + 1,
            },
          },
          newArrivalAttribute: {
            create: {
              badgeText: "New Arrival",
              displayOrder: i + 1,
              startDate: newArrivalStart,
              endDate: newArrivalEnd,
            },
          },
        },
      });
      console.log(`✅ Created Product: ${newProduct.title} (ID: ${newProduct.id})`);
    }
  }

  console.log("🎉 Successfully seeded Toys & Sports Products!");
}

main()
  .catch((err) => {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
