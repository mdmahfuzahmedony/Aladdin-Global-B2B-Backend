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
  // 1. Personalized 3D Moon Lamp
  {
    title: "কাস্টমাইজড ছবি ও খোদাই করা টেক্সট সহ ১৬ কালার থ্রিডি মুন ল্যাম্প (রিমোট ও টাচ কন্ট্রোল) | Personalized 3D Moon Lamp",
    sku: "GFT-PER-MOON-16COL",
    slug: "personalized-custom-photo-3d-moon-lamp-16-colors",
    shortDescription:
      "১৬ রঙের আরজিবি লাইটিং, কাঠের স্ট্যান্ড, রিমোট ও টাচ সেন্সর, ইউএসবি রিচার্জেবল ব্যাটারি এবং আপনার যেকোনো ছবি ও ব্যক্তিগত শুভেচ্ছা বার্তা খোদাই করার সুবিধা সহ প্রিমিয়াম থ্রিডি মুন ল্যাম্প।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">কাস্টমাইজড থ্রিডি মুন ল্যাম্প গিফট বিবরণ:</h3>
  <p>
    প্রিয়জনের জন্মদিন, বিবাহবার্ষিকী, ভ্যালেন্টাইনস ডে কিংবা যেকোনো স্মরণীয় মুহূর্তকে চিরস্থায়ী করে রাখতে <strong>Personalized 3D Moon Lamp</strong> এক অনন্য উপহার। নাসা থেকে প্রাপ্ত চাঁদের প্রকৃত সারফেস ডেটা ব্যবহার করে থ্রিডি প্রিন্টিং প্রযুক্তিতে তৈরি এই ল্যাম্পে আপনার পছন্দের ছবি ও ভালোবাসার বার্তা নিখুঁতভাবে ফুটিয়ে তোলা হয়।
  </p>
  <div class="my-4 rounded-xl bg-amber-50/70 p-4 border border-amber-200">
    <h4 class="font-bold text-amber-900 text-sm mb-1">মুন ল্যাম্পের বিশেষ সুবিধাসমূহ:</h4>
    <ul class="list-disc pl-5 text-xs text-amber-800 space-y-1">
      <li><strong>১৬ কালার লাইট:</strong> রিমোট ও টাচ সেন্সর দিয়ে ১৬টি ভিন্ন রঙ এবং ব্রাইটনেস কন্ট্রোল করা যায়</li>
      <li><strong>কাস্টমাইজেশন:</strong> হাই-রেজোলিউশন ছবি এবং যেকোনো ভাষা বা ফন্টে নাম/বার্তা খোদাই</li>
      <li><strong>রিচার্জেবল:</strong> বিল্ট-ইন ৫০০mAh লিথিয়াম ব্যাটারি (USB চার্জিং কেবল সহ, ফুল চার্জে ৮-১০ ঘণ্টা জ্বলে)</li>
      <li><strong>স্ট্যান্ড ও গিফট বক্স:</strong> খাঁটি কাঠের আধুনিক স্ট্যান্ড এবং আকর্ষণীয় প্রটেক্টিভ গিফট বক্স</li>
      <li><strong>মেটেরিয়াল:</strong> শতভাগ পরিবেশবান্ধব ও নিরাপদ নন-টক্সিক PLA পলিমার</li>
    </ul>
  </div>
</div>
`,
    stockQuantity: 60,
    categorySearch: "Personalized Gifts",
    regularPrice: 2200,
    salePrice: 1650,
    flashSalePrice: 1490,
    images: [
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=800&q=80",
    ],
    rating: 4.9,
    reviewsCount: 184,
    unitsSold: 620,
    reviewSnippet: "ছবি প্রিন্ট নিখুঁত এসেছে! কাঠের স্ট্যান্ডটা দেখতেও খুব চমৎকার। দারুণ একটি গিফট!",
    attributes: {
      giftType: "Personalized & Customized Gifts / পার্সোনালাইজড উপহার",
      occasion: "Birthday, Anniversary, Valentine, Special Occasions",
      recipient: "Couples, Friends, Family, Loved Ones",
      material: "Eco-Friendly PLA + Solid Natural Wood Stand",
      lightingFeatures: "16 RGB Colors + Remote & Touch Sensor + Dimmable",
      batteryPower: "500mAh USB Rechargeable (8-10 Hours Backup)",
      customizationOptions: "Custom Photo + Text Engraving on Back",
      packaging: "Luxury Premium Hardboard Gift Box",
      countryOfOrigin: "Bangladesh (Customized in-house)",
      customSpecs: [
        { id: "spec_1", label: "ল্যাম্প সাইজ", value: "15 cm (6 Inch Diameter)" },
        { id: "spec_2", label: "চার্জিং সময়", value: "2 Hours USB Fast Charge" },
        { id: "spec_3", label: "প্যাকেজে অন্তর্ভুক্ত", value: "Moon Lamp, Wooden Base, Remote, USB Cable, Manual" },
      ],
    },
  },

  // 2. Magic Color Changing Photo Mug
  {
    title: "কাস্টমাইজড সিরামিক ম্যাজিক কালার চেঞ্জিং ফটো মগ (গরম পানীয় ঢাললে ছবি ভেসে ওঠে) | Magic Photo Mug",
    sku: "GFT-MUG-MAGC-BLK",
    slug: "customized-ceramic-magic-photo-color-changing-mug",
    shortDescription:
      "কালো সারফেস যা গরম চা বা কফি ঢাললে জাদুকরীভাবে মুহূর্তেই আপনার পছন্দের ছবি ও বার্তা প্রদর্শন করে। প্রিমিয়াম সিরামিক, মাইক্রোওয়েভ সেফ এবং হাই-গ্লস ফিনিশ।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">ম্যাজিক কালার চেঞ্জিং ফটো মগ বিবরণ:</h3>
  <p>
    প্রতিদিনের সকালের চা বা কফির মুহূর্তকে চমকে দিতে <strong>Customized Magic Color Changing Photo Mug</strong> সেরা পছন্দ। স্বাভাবিক অবস্থায় মগটি সম্পূর্ণ সাধারণ কালো দেখায়, কিন্তু এতে গরম চা, কফি বা গরম পানি ঢাললেই কালো স্তর অদৃশ্য হয়ে আপনার দেয়া ছবি ও বিশেষ বার্তা স্পষ্ট ফুটে ওঠে!
  </p>
  <div class="my-4 rounded-xl bg-purple-50/70 p-4 border border-purple-200">
    <h4 class="font-bold text-purple-900 text-sm mb-1">ম্যাজিক মগের বৈশিষ্ট্যসমূহ:</h4>
    <ul class="list-disc pl-5 text-xs text-purple-800 space-y-1">
      <li><strong>থার্মোক্রোমিক প্রযুক্তি:</strong> তাপ সংবেদনশীল কোটিং যা গরম পানীয়ের স্পর্শে ছবি দৃশ্যমান করে</li>
      <li><strong>সিরামিক কোয়ালিটি:</strong> প্রিমিয়াম এ-গ্রেড ফুড-সেফ সিরামিক ক্লে</li>
      <li><strong>ক্যাপাসিটি:</strong> ৩৫০ মিলি স্ট্যান্ডার্ড কফি মগ সাইজ (11 oz)</li>
      <li><strong>প্রিন্ট স্থায়িত্ব:</strong> আল্ট্রা-এইচডি সাবলিমেশন প্রিন্ট যা বিবর্ণ বা উঠে যায় না</li>
      <li><strong>মাইক্রোওয়েভ সেফ:</strong> মাইক্রোওয়েভ ওভেনে গরম করার সম্পূর্ণ উপযোগী</li>
    </ul>
  </div>
</div>
`,
    stockQuantity: 120,
    categorySearch: "Mugs & Cups",
    regularPrice: 750,
    salePrice: 520,
    flashSalePrice: 450,
    images: [
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=800&q=80",
    ],
    rating: 4.8,
    reviewsCount: 240,
    unitsSold: 980,
    reviewSnippet: "গরম পানি ঢালার সাথে সাথে ছবি ভেসে ওঠার দৃশ্যটা এক কথায় ম্যাজিক! বন্ধু খুব খুশি হয়েছে।",
    attributes: {
      giftType: "Drinkware / Personalized Mugs",
      occasion: "Birthday, Friendship Day, Office Gift, Corporate",
      recipient: "Friends, Colleagues, Family, Partner",
      material: "Grade-A Food-Safe Ceramic",
      capacity: "350 ml (11 oz)",
      specialFeature: "Heat-Activated Thermochromic Color Changing Surface",
      customizationOptions: "Custom Photo, Name, Logo or Quote",
      packaging: "Shock-proof Thermocol Box + Color Gift Box",
      countryOfOrigin: "Bangladesh (Customized in-house)",
      customSpecs: [
        { id: "spec_1", label: "ওয়াশ নির্দেশিকা", value: "Hand Wash Recommended (হাতে পরিষ্কার করুন)" },
        { id: "spec_2", label: "প্রিন্ট টেকনোলজি", value: "Ultra-HD 300+ DPI Sublimation Heat Transfer" },
      ],
    },
  },

  // 3. Romantic Couple Watch & Wallet Combo Gift Box
  {
    title: "লাক্সারি কাপল রোমান্টিক ওয়াচ ও জেনুইন লেদার ওয়ালেট গিফট কম্বো বক্স | Couple Watch & Wallet Combo Box",
    sku: "GFT-CPL-WAT-WAL-LUX",
    slug: "luxury-romantic-couple-watch-leather-wallet-gift-combo-box",
    shortDescription:
      "জোড়া ম্যাচিং কাপল রিস্ট ওয়াচ, প্রিমিয়াম জেনুইন লেদার ওয়ালেট, লেডিস পার্স, মেটালিক কি-রিং এবং ভেলভেট লাইনিং লাক্সারি উডেন গিফট বক্স সহ যুগলদের সেরা উপহার প্যাকেজ।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">লাক্সারি কাপল গিফট বক্স বিবরণ:</h3>
  <p>
    বিয়ে, এনগেজমেন্ট কিংবা বিবাহবার্ষিকীতে উপহার দেওয়ার জন্য <strong>Luxury Couple Gift Combo Box</strong> এক রাজকীয় পছন্দ। এতে রয়েছে বর ও কনের জন্য একজোড়া ম্যাচিং ওয়াটারপ্রুফ অ্যানালগ হাতঘড়ি, শতভাগ খাঁটি চামড়ার জেন্টসম্যান ওয়ালেট, লেডিস স্লিম ক্লাচ এবং গোল্ডেন কি-চেইন।
  </p>
  <div class="my-4 rounded-xl bg-rose-50/70 p-4 border border-rose-200">
    <h4 class="font-bold text-rose-900 text-sm mb-1">গিফট কম্বো বক্সে যা যা থাকছে:</h4>
    <ul class="list-disc pl-5 text-xs text-rose-800 space-y-1">
      <li><strong>১ জোড়া কাপল ঘড়ি:</strong> জাপানিজ কোয়ার্টজ মুভমেন্ট, ওয়াটারপ্রুফ অ্যালয় কেস এবং স্ক্র্যাচ-প্রুফ গ্লাস</li>
      <li><strong>১টি জেন্টস ওয়ালেট:</strong> খাঁটি কাওহাইড লেদার, মাল্টিপল কার্ড স্লট ও আরএফআইডি প্রটেকশন</li>
      <li><strong>১টি লেডিস ক্লাচ:</strong> সফট ফিনিশড প্রিমিয়াম লেদার স্লিম পার্স</li>
      <li><strong>১টি গোল্ডেন কিচেইন:</strong> কাপল হার্ট শেপড প্রিমিয়াম মেটালিক কি-রিং</li>
      <li><strong>লাক্সারি প্রেজেন্টেশন বক্স:</strong> সাটিন ফিতা ও ভেলভেট কুশন সহ রাজকীয় হার্ডবক্স</li>
    </ul>
  </div>
</div>
`,
    stockQuantity: 45,
    categorySearch: "Couple Gifts",
    regularPrice: 3800,
    salePrice: 2950,
    flashSalePrice: 2690,
    images: [
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80",
    ],
    rating: 4.9,
    reviewsCount: 112,
    unitsSold: 370,
    reviewSnippet: "বক্সের প্রেজেন্টেশন দেখে মন ভরে গেছে! ঘড়ি এবং লেদার ওয়ালেটের কোয়ালিটি সত্যিই চমৎকার।",
    attributes: {
      giftType: "Couple Gifts / কম্বো গিফট বক্স",
      occasion: "Wedding, Anniversary, Engagement, Valentine",
      recipient: "Husband & Wife, Bride & Groom, Couple",
      materialsIncluded: "Japanese Quartz Watches + 100% Genuine Cowhide Leather",
      packagePieces: "2 Watches + 1 Gents Wallet + 1 Ladies Purse + 1 Keychain + Box",
      warranty: "1 Year Watch Movement Warranty",
      packaging: "Royal Velvet Cushioned Hard Gift Box with Satin Ribbon",
      countryOfOrigin: "Imported / Assembled in Bangladesh",
      customSpecs: [
        { id: "spec_1", label: "ঘড়ির ডায়াল", value: "Gent: 40mm | Lady: 32mm Quartz Water Resistant" },
        { id: "spec_2", label: "চামড়ার ধরণ", value: "Top-Grain Soft Cowhide Leather (100% Leather)" },
      ],
    },
  },

  // 4. Rotating Wooden Photo Frame with Warm LED
  {
    title: "রোটেটিং ডাবল-সাইডেড উডেন ফটো ফ্রেম উইথ ওয়ার্ম এলইডি লাইট | Rotating Wooden Photo Frame Lamp",
    sku: "GFT-PHT-ROTN-LED",
    slug: "rotating-double-sided-wooden-photo-frame-warm-led-lamp",
    shortDescription:
      "৩৬০ ডিগ্রি রোটেটিং ডাবল সাইড ফটো স্লট, প্রাকৃতিক মেহগনি উডেন ফিনিশ, ওয়ার্ম অ্যাম্বিয়েন্ট এলইডি লাইটিং এবং মেমোরি কার্ড স্লট সহ অসাধারণ টেবিলটপ ফটো ফ্রেম ল্যাম্প।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">রোটেটিং উডেন ফটো ফ্রেম ল্যাম্প বিবরণ:</h3>
  <p>
    প্রিয় স্মৃতিগুলোকে ঘরের টেবিলে চিরসবুজ করে রাখতে <strong>Rotating Wooden Photo Frame Lamp</strong> অতুলনীয়। এর ডাবল-সাইডেড ফ্রেমটি ৩৬০ ডিগ্রি সহজে ঘোরানো যায়, যাতে একই সাথে ২টি স্মরণীয় ছবি রাখা যায় এবং রাতে ওয়ার্ম এলইডি গ্লো রুমের সৌন্দর্য বহুগুণ বাড়িয়ে তোলে।
  </p>
  <div class="my-4 rounded-xl bg-orange-50/70 p-4 border border-orange-200">
    <h4 class="font-bold text-orange-900 text-sm mb-1">ফ্রেমের মূল বৈশিষ্ট্যসমূহ:</h4>
    <ul class="list-disc pl-5 text-xs text-orange-800 space-y-1">
      <li><strong>ডাবল সাইড ডিসপ্লে:</strong> দুটি ৪x৬ বা ৫x৭ ইঞ্চি ছবি সহজেই সামনে ও পেছনে সেট করা যায়</li>
      <li><strong>৩৬০° রোটেশন:</strong> মসৃণ মেটাল বিয়ারিং দ্বারা আলতো ছোঁয়াতেই ফ্রেমটি ঘুরবে</li>
      <li><strong>ওয়ার্ম এলইডি অ্যাম্বিয়েন্স:</strong> চোখ জুড়ানো মৃদু উষ্ণ আলো যা নাইট ল্যাম্প হিসেবে কাজ করে</li>
      <li><strong>সলিড উড:</strong> পলিশড ন্যাচারাল মেহগনি কাঠ, যা টেকসই এবং পোকামাকড় প্রতিরোধী</li>
    </ul>
  </div>
</div>
`,
    stockQuantity: 50,
    categorySearch: "Photo Frames",
    regularPrice: 1650,
    salePrice: 1250,
    flashSalePrice: 1090,
    images: [
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80",
    ],
    rating: 4.8,
    reviewsCount: 76,
    unitsSold: 280,
    reviewSnippet: "কাঠের ফিনিশ অনেক প্রিমিয়াম। লাইট জ্বালালে ছবিগুলো দেখতে অপার্থিব লাগে।",
    attributes: {
      giftType: "Home Decor / Photo Frames",
      occasion: "Anniversary, Birthday, Housewarming, Family Gathering",
      recipient: "Parents, Couples, Friends, Grandparents",
      material: "Seasoned Solid Hardwood + Clear Acrylic Glass",
      photoCapacity: "Double-Sided 2 Photos (4x6 or 5x7 Inch)",
      lighting: "Warm Golden LED Strip with USB Plug / Switch",
      packaging: "Corner Protected Bubble Wrap + Rigid Gift Box",
      countryOfOrigin: "Bangladesh (Handcrafted)",
      customSpecs: [
        { id: "spec_1", label: "ফ্রেম পরিমাপ", value: "23 x 20 x 5 cm Solid Wooden Base" },
        { id: "spec_2", label: "পাওয়ার উৎস", value: "Standard 5V USB Cable with On/Off Button" },
      ],
    },
  },

  // 5. Royal Oud & French Eau De Parfum Luxury Gift Set (Pack of 4)
  {
    title: "রয়েল উদ অ্যান্ড ফ্রেঞ্চ লাক্সারি লং-লাস্টিং পারফিউম গিফট সেট (৪ টি মিনি বোতল) | Luxury Perfume Gift Set",
    sku: "GFT-PRF-OUD-SET4",
    slug: "royal-oud-french-luxury-long-lasting-perfume-gift-set-pack-of-4",
    shortDescription:
      "অ্যালকোহল-মুক্ত খাঁটি ডি ভ্যালেন্টিনো ফ্রেগ্রেন্স, লং-লাস্টিং প্রজেকশন, রয়্যাল কালবেন উদ ও ফ্রেঞ্চ অ্যারোমার সমন্বয়ে তৈরি আকর্ষণীয় লাক্সারি ম্যাগনেটিক পারফিউম গিফট বক্স।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">লাক্সারি পারফিউম গিফট সেট বিবরণ:</h3>
  <p>
    সুগন্ধির মতো মার্জিত ও রাজকীয় উপহার আর হয় না। <strong>Royal Oud & French Perfume Gift Set</strong> এ রয়েছে চারটি ভিন্ন সিগনেচার ফ্রেগ্রেন্স (Oud Royale, French Rose & Vanilla, Ocean Breeze, এবং Woody Amber), যা যেকোনো অনুষ্ঠানে উপহার হিসেবে সর্বোচ্চ প্রশংসনীয়।
  </p>
  <div class="my-4 rounded-xl bg-indigo-50/70 p-4 border border-indigo-200">
    <h4 class="font-bold text-indigo-900 text-sm mb-1">পারফিউম সেটের বিশেষত্ব:</h4>
    <ul class="list-disc pl-5 text-xs text-indigo-800 space-y-1">
      <li><strong>লং-লাস্টিং ফ্রেগ্রেন্স:</strong> ১২ থেকে ২৪ ঘণ্টা দীর্ঘস্থায়ী প্রজেকশন ও সিল্যাজ</li>
      <li><strong>৪টি ভ্যারিয়েন্ট:</strong> ওরিয়েন্টাল উদ, ক্লাসিকাল ফ্রেঞ্চ ফ্লোরাল, একোয়াটিক স্পোর্ট ও ওয়ার্ম অ্যাম্বার</li>
      <li><strong>বোতল সাইজ:</strong> ২৫ মিলি করে ৪টি রিফাইনড ক্রিস্টাল গ্লাস স্প্রে বোতল (মোট ১০০ মিলি)</li>
      <li><strong>প্রিমিয়াম বক্স:</strong> ম্যাগনেটিক ল্যাচ ও গোল্ড ফয়েল এমবসিং সহ আন্তর্জাতিক মানের বক্স</li>
    </ul>
  </div>
</div>
`,
    stockQuantity: 70,
    categorySearch: "Perfume Gift Sets",
    regularPrice: 2800,
    salePrice: 2150,
    flashSalePrice: 1890,
    images: [
      "https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=800&q=80",
    ],
    rating: 4.9,
    reviewsCount: 135,
    unitsSold: 510,
    reviewSnippet: "চারটা পারফিউমের গন্ধই অত্যন্ত মনমাতানো! বিশেষ করে রয়্যাল উদটা অসাধারণ লং-লাস্টিং।",
    attributes: {
      giftType: "Fragrance / Luxury Perfume Sets",
      occasion: "Eid, Wedding, Birthday, Corporate, Festival",
      recipient: "Men & Women (Unisex Collection)",
      volumeTotal: "4 x 25 ml = 100 ml Eau De Parfum (EDP)",
      scentFamily: "Royal Oriental Oud, French Floral, Fresh Aquatic, Woody Amber",
      longevity: "12 - 24 Hours Long Lasting Projection",
      packaging: "Luxury Hardboard Magnetic Box with Gold Foil Embossing",
      countryOfOrigin: "UAE / France Essence (Packed in Bangladesh)",
      customSpecs: [
        { id: "spec_1", label: "কনসেন্ট্রেশন", value: "25% Eau De Parfum High Oil Concentration" },
        { id: "spec_2", label: "ব্যবহারের ধরন", value: "Crystal Fine Mist Atomizer Spray" },
      ],
    },
  },

  // 6. Traditional Handcrafted Wooden & Brass Islamic Calligraphy Showpiece
  {
    title: "হাতে খোদাই করা কাঠের ও ব্রাস ইসলামিক ক্যালিগ্রাফি ডেস্ক শোপিস (আল্লাহ ও মুহাম্মদ নাম) | Islamic Brass Showpiece",
    sku: "GFT-HND-CALLI-WOOD",
    slug: "handcrafted-wooden-brass-islamic-calligraphy-tabletop-showpiece",
    shortDescription:
      "খাঁটি মেহগনি কাঠ ও চকচকে ব্রাস মেটালের হস্তশিল্প, নিখুঁত অ্যারাবিক ক্যালিগ্রাফি এবং প্রিমিয়াম গোল্ডেন ল্যাকার কোটিং সহ ঘর ও অফিসের টেবিলের জন্য সেরা ইসলামিক উপহার শোপিস।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">হস্তশিল্প ইসলামিক ক্যালিগ্রাফি শোপিস বিবরণ:</h3>
  <p>
    নতুন ফ্ল্যাটের গৃহপ্রবেশ, অফিস উদ্বোধন, রমজান, ঈদ কিংবা যেকোনো ধর্মীয় ও পারিবারিক শুভক্ষণে <strong>Handcrafted Islamic Calligraphy Showpiece</strong> অত্যন্ত মর্যাদাপূর্ণ একটি উপহার। অভিজ্ঞ কারিগরদের নিখুঁত হাতে খোদাই করা পবিত্র নাম ও গোল্ডেন ব্রাস আর্ট ঘর ও অফিসকে আলোকিত ও বরকতময় করে তোলে।
  </p>
  <div class="my-4 rounded-xl bg-teal-50/70 p-4 border border-teal-200">
    <h4 class="font-bold text-teal-900 text-sm mb-1">শোপিসের বৈশিষ্ট্যসমূহ:</h4>
    <ul class="list-disc pl-5 text-xs text-teal-800 space-y-1">
      <li><strong>হস্তশিল্প:</strong> শতভাগ খাঁটি দেশীয় কাঠের বেসের ওপর নিখুঁত হ্যান্ড-কার্ভিং</li>
      <li><strong>মেটাল ব্রাস আর্ট:</strong> অ্যান্টি-টার্নিশ গোল্ডেন ল্যাকার ফিনিশড খাঁটি পিতল বা ব্রাস</li>
      <li><strong>পরিমাপ:</strong> ১০ x ৮ ইঞ্চি কমপ্যাক্ট টেবিলটপ ও ডেস্ক সাইজ</li>
      <li><strong>উপযুক্ততা:</strong> লিভিং রুমের ক্যাবিনেট, অফিস ডেস্ক কিংবা কার ড্যাশবোর্ডে শোভা বাড়াতে উপযুক্ত</li>
    </ul>
  </div>
</div>
`,
    stockQuantity: 40,
    categorySearch: "Handicrafts",
    regularPrice: 1950,
    salePrice: 1450,
    flashSalePrice: 1290,
    images: [
      "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
    ],
    rating: 4.9,
    reviewsCount: 68,
    unitsSold: 230,
    reviewSnippet: "ক্যালিগ্রাফির ফিনিশিং এক কথায় অসাধারণ! নতুন ফ্ল্যাটের উপহার হিসেবে দিয়েছিলাম, সবাই প্রশংসা করেছে।",
    attributes: {
      giftType: "Handicrafts & Traditional Art / হস্তশিল্প শোপিস",
      occasion: "Housewarming, Eid, Corporate, Religious Event",
      recipient: "Elders, Family, Colleagues, Clients, Islamic Scholars",
      material: "Solid Seasoned Teak/Mahogany Wood + Pure Brass Metal",
      dimensions: "10 x 8 x 2.5 Inch Desktop Tabletop Stand",
      finishing: "Anti-Rust Golden Lacquer Coating with Velvet Base",
      packaging: "Custom Foam-Padded Gift Box with Gold Handle",
      countryOfOrigin: "Bangladesh (Handcrafted by Local Artisans)",
      customSpecs: [
        { id: "spec_1", label: "ক্যালিগ্রাফি টেক্সট", value: "Allah & Muhammad (SW) Dual Arabic Script" },
        { id: "spec_2", label: "স্থায়িত্ব", value: "Lifetime Rust-Free Lacquered Polish" },
      ],
    },
  },
];

async function main() {
  console.log("🌱 Starting Seeding Gifts & Crafts Products...");

  const vendor = await prisma.vendor.findFirst();
  if (!vendor) {
    throw new Error("No vendor found in the database. Please register a vendor first.");
  }
  console.log(`👤 Using Vendor: ${vendor.storeName} (${vendor.id})`);

  const allCategories = await prisma.category.findMany({
    include: { parent: true },
  });

  const flashSaleStart = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const flashSaleEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const newArrivalStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const newArrivalEnd = new Date(Date.now() + 45 * 24 * 60 * 60 * 1000);

  for (let i = 0; i < productsToSeed.length; i++) {
    const item = productsToSeed[i];

    // Look for category matching item.categorySearch
    let targetCat = allCategories.find(
      (c) =>
        c.name.toLowerCase() === item.categorySearch.toLowerCase() ||
        c.slug.toLowerCase().includes(item.categorySearch.toLowerCase().replace(/\s+/g, "-"))
    );

    if (!targetCat) {
      targetCat = allCategories.find((c) =>
        c.name.toLowerCase().includes(item.categorySearch.toLowerCase().split(" ")[0])
      );
    }

    if (!targetCat) {
      targetCat = allCategories.find(
        (c) =>
          c.name.toLowerCase().includes("gift") ||
          c.slug.toLowerCase().includes("gift")
      );
    }

    if (!targetCat) {
      throw new Error(`Category not found for: ${item.categorySearch}`);
    }

    console.log(`📦 Seeding "${item.title.substring(0, 45)}..." into [${targetCat.name}] (Parent: ${targetCat.parent?.name || "NONE"})`);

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
          categoryId: targetCat.id,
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
                discountBadge: "Hot Gift Deal",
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
                salesBadge: "Best Gift Pick",
                isExpressEligible: true,
              },
              update: {
                unitsSold: item.unitsSold,
                salesBadge: "Best Gift Pick",
              },
            },
          },
          featuredAttribute: {
            upsert: {
              create: {
                featuredBadgeText: "সেরা গিফট",
                bannerImage: item.images[0],
                displayOrder: i + 1,
              },
              update: {
                featuredBadgeText: "সেরা গিফট",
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
          categoryId: targetCat.id,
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
              discountBadge: "Hot Gift Deal",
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
              salesBadge: "Best Gift Pick",
              isExpressEligible: true,
            },
          },
          featuredAttribute: {
            create: {
              featuredBadgeText: "সেরা গিফট",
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

  console.log("🎉 Successfully seeded Gifts & Crafts Products!");
}

main()
  .catch((err) => {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
