import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../.env") });
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is missing in backend/.env");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

interface ProductSeedItem {
  title: string;
  sku: string;
  slug: string;
  shortDescription: string;
  descriptionHtml: string;
  stockQuantity: number;
  categoryId: string;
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

const industrialProductsToSeed: ProductSeedItem[] = [
  // 1. Fiber Laser Metal Cutting Machine 3000W
  {
    title: "৩০০০ ওয়াট সিএনসি ফাইবার লেজার মেটাল কাটিং মেশিন | CNC Fiber Laser Metal Cutting Machine 3000W",
    sku: "MACH-FIB-3000W-CNC",
    slug: "cnc-fiber-laser-metal-cutting-machine-3000w-raycus",
    shortDescription:
      "রেইকাস (Raycus) ৩০০০W ফাইবার লেজার সোর্স, সাইপকাট সিএনসি সিস্টেম ও ডুয়াল ওয়াটার চিলার সহ হেভি ডিউটি শীট মেটাল কাটিং মেশিন। কার্বন স্টীল ও স্টেইনলেস স্টীল নিখুঁত কাটার জন্য উপযোগী।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">৩০০০ ওয়াট সিএনসি ফাইবার লেজার মেশিনের বিবরণ:</h3>
  <p>
    <strong>Raycus 3000W Fiber Laser Cutting Machine (FL-3015E)</strong> আধুনিক মেটাল ফেব্রিকেশন ও শীট মেটাল কাটিং শিল্পের জন্য একটি নির্ভরযোগ্য ও অত্যন্ত দ্রুতগতির মেশিন। ৩০০০ x ১৫০০ মিমি কাটিং বেড এরিয়া এবং অটো-ফোকাস লেজার হেড সহ এটি ২০ মিমি পর্যন্ত কার্বন স্টীল ও ১০ মিমি স্টেইনলেস স্টীল অত্যন্ত মসৃণভাবে কাটতে সক্ষম।
  </p>
  <div class="my-4 rounded-xl bg-amber-50/70 p-4 border border-amber-200">
    <h4 class="font-bold text-amber-900 text-sm mb-1">মূল বৈশিষ্ট্য ও স্পেসিফিকেশন:</h4>
    <ul class="list-disc pl-5 text-xs text-amber-800 space-y-1">
      <li><strong>লেজার সোর্স:</strong> ৩০০০ ওয়াট (৩ কিলোওয়াট) Raycus ফাইবার লেজার</li>
      <li><strong>কাটিং এরিয়া:</strong> ৩০০০ মিমি x ১৫০০ মিমি (১০ x ৫ ফুট)</li>
      <li><strong>কন্ট্রোল সিস্টেম:</strong> CypCut ইন্টেলিজেন্ট সিএনসি সফটওয়্যার</li>
      <li><strong>কাটিং ক্ষমতা:</strong> কার্বন স্টীল সর্বোচ্চ ২০ মিমি, এসএস ১০ মিমি, অ্যালুমিনিয়াম ৮ মিমি</li>
      <li><strong>পাওয়ার ও ভোল্টেজ:</strong> ৩৮০ ভোল্ট, ৩-ফেজ, ৫০ হার্জ</li>
      <li><strong>ওয়ারেন্টি ও সাপোর্ট:</strong> ২ বছর ফ্রি পার্টস ও টেকনিক্যাল সার্ভিস ওয়ারেন্টি</li>
    </ul>
  </div>
</div>`,
    stockQuantity: 5,
    categoryId: "c533e3d4-38c7-4e00-9900-1081a44a4241", // Metal & Fabrication Machinery
    regularPrice: 2850000,
    salePrice: 2650000,
    flashSalePrice: 2590000,
    images: [
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=800&auto=format&fit=crop&q=80",
    ],
    rating: 4.9,
    reviewsCount: 14,
    unitsSold: 8,
    reviewSnippet: "লেজার কাটিং স্পিড ও একিউরেসি অবিশ্বাস্য! কার্বন স্টিলে একদম স্মুথ ফিনিশ পাওয়া যায়।",
    attributes: {
      machineryType: "CNC Fiber Laser Cutting Machine",
      brand: "Raycus / Bodor",
      modelNumber: "FL-3015E",
      powerRating: "3000W (3 kW)",
      voltagePhase: "380V / 3-Phase / 50Hz",
      outputCapacity: "3000 x 1500 mm (20mm Carbon Steel, 10mm SS)",
      operatingSpecs: "Max Speed 120m/min, Accuracy ±0.03mm",
      controlSystem: "CypCut CNC System with Auto-Focus Head",
      automationGrade: "Fully Automatic CNC",
      safetyFeatures: "Protective Laser Enclosure, Auto Gas Purge, Emergency Stop",
      certification: "CE Certified & ISO 9001",
      warrantyPeriod: "2 Years Free Service & Parts",
      customSpecs: [
        { key: "Laser Source Brand", value: "Raycus Fiber Laser (100,000 hrs life)" },
        { key: "Cooling Chiller", value: "Dual Temp Industrial Water Chiller CWFL-3000" },
      ],
    },
  },

  // 2. Direct Drive Industrial Computerized Lockstitch Sewing Machine
  {
    title: "জুকি ডিরেক্ট ড্রাইভ কম্পিউটারাইজড ইন্ডাস্ট্রিয়াল সেলাই মেশিন | Juki Direct Drive Industrial Sewing Machine",
    sku: "MACH-JUK-DDL9000C",
    slug: "juki-direct-drive-computerized-lockstitch-industrial-sewing-machine",
    shortDescription:
      "বিল্ট-ইন ডিরেক্ট ড্রাইভ সার্ভো মোটর, অটোমেটিক থ্রেড ট্রিমার ও টাচ কন্ট্রোল প্যানেল সহ গার্মেন্টস ও টেক্সটাইল কারখানার জন্য আসল জুকি হাই-স্পিড লকস্টিশ সেলাই মেশিন।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">জুকি DDL-9000C ইন্ডাস্ট্রিয়াল সেলাই মেশিনের বিবরণ:</h3>
  <p>
    <strong>Juki DDL-9000C-SMS</strong> বিশ্বের অন্যতম জনপ্রিয় হাই-স্পিড ১-নিডল লকস্টিশ ইন্ডাস্ট্রিয়াল সেলাই মেশিন। ডিরেক্ট ড্রাইভ সার্ভো মোটরের কারণে এটি ৭০% পর্যন্ত বিদ্যুৎ সাশ্রয়ী, অত্যন্ত নীরব এবং সর্বোচ্চ ৫০০০ স্টিচ প্রতি মিনিটে সেলাই করতে পারে।
  </p>
  <div class="my-4 rounded-xl bg-blue-50/70 p-4 border border-blue-200">
    <h4 class="font-bold text-blue-900 text-sm mb-1">মূল বৈশিষ্ট্য ও স্পেসিফিকেশন:</h4>
    <ul class="list-disc pl-5 text-xs text-blue-800 space-y-1">
      <li><strong>ব্র্যান্ড ও মডেল:</strong> Juki DDL-9000C-SMS (অফিসিয়াল)</li>
      <li><strong>সেলাই গতি:</strong> সর্বোচ্চ ৫০০০ স্টিচ প্রতি মিনিট (RPM)</li>
      <li><strong>মোটর:</strong> ৫৫০ ওয়াট ডিরেক্ট ড্রাইভ এনার্জি সেভিং সার্ভো মোটর</li>
      <li><strong>অটোমেশন:</strong> অটো সুতা কাটিং, অটো রিভার্স ফিড ও ওয়াইপার</li>
      <li><strong>ভোল্টেজ:</strong> ২২০ ভোল্ট সিঙ্গেল ফেজ (নরমাল বিদ্যুৎ লাইনে চলে)</li>
      <li><strong>ওয়ারেন্টি:</strong> ১ বছর ফ্রি পার্টস ও মেকানিক সার্ভিস ওয়ারেন্টি</li>
    </ul>
  </div>
</div>`,
    stockQuantity: 35,
    categoryId: "bd318bf9-6595-448e-b261-f27c2c52e37d", // Textile & Garments Machinery
    regularPrice: 78000,
    salePrice: 72500,
    flashSalePrice: 69900,
    images: [
      "https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1605289355680-75fb41239154?w=800&auto=format&fit=crop&q=80",
    ],
    rating: 4.8,
    reviewsCount: 28,
    unitsSold: 54,
    reviewSnippet: "গার্মেন্টসে প্রোডাকশনের জন্য অসাধারণ মেশিন। শব্দ ও ভাইব্রেশন একদমই নেই।",
    attributes: {
      machineryType: "Direct Drive Industrial Lockstitch Sewing Machine",
      brand: "Juki",
      modelNumber: "DDL-9000C-SMS",
      powerRating: "550W Servo Motor",
      voltagePhase: "220V Single Phase / 50Hz",
      outputCapacity: "Medium to Heavy Fabric (Denim, Woven, Knit)",
      operatingSpecs: "Max Speed 5,000 SPM, Stitch Length 0-5mm",
      sewingSpeed: "5,000 SPM",
      automationGrade: "Fully Automatic (Auto Thread Trimmer & Reverse)",
      controlSystem: "Digital Touch Control Panel",
      safetyFeatures: "Finger Protection Guard & Belt Enclosure",
      certification: "CE Certified & ISO 9001",
      warrantyPeriod: "1 Year Free Service & Parts",
      customSpecs: [
        { key: "Needle System", value: "DB x 1 (#9 to #18)" },
        { key: "Lubrication", value: "Automatic Micro-Quantity Oil Lubrication" },
      ],
    },
  },

  // 3. Automatic Carton Sealing & Strapping Packaging Machine
  {
    title: "অটোমেটিক কার্টুন সিলিং ও প্যাকেজিং মেশিন | Automatic Carton Sealing & Strapping Machine",
    sku: "MACH-HUA-FXJ6050",
    slug: "automatic-carton-sealing-packaging-machine-hualian",
    shortDescription:
      "ইন্ডাস্ট্রিয়াল কার্টুন বক্সের ওপর ও নিচে একই সাথে টেপ লাগানো ও প্যাকিং করার জন্য হাই-স্পিড অটোমেটিক সিলিং মেশিন। প্রতি মিনিটে ২০-২৫ টি কার্টুন প্যাক করতে সক্ষম।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">হুয়ালিয়ান অটোমেটিক কার্টুন সিলিং মেশিনের বিবরণ:</h3>
  <p>
    <strong>Hualian FXJ-6050 Automatic Carton Sealer</strong> ম্যানুফ্যাকচারিং, ই-কমার্স ও প্যাকেজিং কারখানার জন্য অপরিহার্য। এটি উপরে এবং নিচে একসাথে নির্ভুলভাবে টেপ লাগিয়ে শক্তভাবে কার্টুন সিল করে দেয়, যা সময় ও লেবার খরচ প্রায় ৮০% কমিয়ে আনে।
  </p>
  <div class="my-4 rounded-xl bg-purple-50/70 p-4 border border-purple-200">
    <h4 class="font-bold text-purple-900 text-sm mb-1">মূল বৈশিষ্ট্য ও স্পেসিফিকেশন:</h4>
    <ul class="list-disc pl-5 text-xs text-purple-800 space-y-1">
      <li><strong>মডেল:</strong> Hualian FXJ-6050</li>
      <li><strong>প্যাকিং স্পিড:</strong> প্রতি মিনিটে ২০ থেকে ২৫ টি সম্পূর্ণ কার্টুন</li>
      <li><strong>কার্টুন সাইজ:</strong> প্রস্থ ১৫০-৫০০ মিমি, উচ্চতা ১২০-৬০০ মিমি</li>
      <li><strong>পাওয়ার:</strong> ২৪০ ওয়াট মোটর, ২২০ ভোল্ট সিঙ্গেল ফেজ</li>
      <li><strong>টেপ সাইজ:</strong> ৪৮ মিমি / ৬০ মিমি BOPP আঠালো টেপ</li>
      <li><strong>ওয়ারেন্টি:</strong> ১ বছর ফ্রি পার্টস ও সার্ভিস ওয়ারেন্টি</li>
    </ul>
  </div>
</div>`,
    stockQuantity: 12,
    categoryId: "7db19374-a78a-4ad6-9a97-62306891d6e8", // Printing, Packaging & Publishing Machinery
    regularPrice: 115000,
    salePrice: 98000,
    flashSalePrice: 94500,
    images: [
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1553413077-190dd305871c?w=800&auto=format&fit=crop&q=80",
    ],
    rating: 4.7,
    reviewsCount: 19,
    unitsSold: 31,
    reviewSnippet: "প্যাকেজিং সেকশনের কাজের গতি ৫ গুণ বেড়ে গেছে। খুব মজবুত মেশিন।",
    attributes: {
      machineryType: "Automatic Carton Sealer & Strapping Machine",
      brand: "Hualian",
      modelNumber: "FXJ-6050",
      powerRating: "240W Motor",
      voltagePhase: "220V Single Phase / 50Hz",
      outputCapacity: "20 - 25 Cartons/Minute (Max 500x600mm)",
      operatingSpecs: "Conveyor Speed 20m/min, Tape 48/60mm",
      automationGrade: "Fully Automatic",
      safetyFeatures: "Blade Enclosure Guard, Emergency Stop Switch",
      certification: "CE Certified",
      warrantyPeriod: "1 Year Free Service & Parts",
      customSpecs: [
        { key: "Carton Max Dimensions", value: "W 500 x H 600 mm" },
        { key: "Tape Material", value: "BOPP / PVC Self-Adhesive Tape" },
      ],
    },
  },

  // 4. Commercial Double-Deck 4-Tray Bakery Convection Oven
  {
    title: "কমার্শিয়াল ডাবল ডেক ৪-ট্রে লাক্সারি বেকারি ওভেন | Commercial 2-Deck 4-Tray Luxury Bakery Oven",
    sku: "MACH-SIN-SM602T",
    slug: "commercial-double-deck-4-tray-luxury-bakery-oven-sinmag",
    shortDescription:
      "ফুড গ্রেড SUS 304 স্টেইনলেস স্টীল বডি, ইন্ডিপেন্ডেন্ট আপ-ডাউন ডিজিটাল টেম্পারেচার কন্ট্রোল ও স্টিম ফাংশন সহ প্রিমিয়াম বেকারি ও কনফেকশনারি ওভেন।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">সিনম্যাগ ডাবল ডেক বেকারি ওভেনের বিবরণ:</h3>
  <p>
    <strong>Sinmag SM-602T Commercial Bakery Oven</strong> বড় বেকারি, পেস্ট্রি শপ এবং সুপারশপের জন্য একটি আদর্শ বেকিং মেশিন। এর প্রতি ডেকে ২টি করে মোট ৪টি স্ট্যান্ডার্ড বেকিং ট্রে (৪০০x৬০০ মিমি) রাখা যায়। প্রতিটি ডেকের উপরের ও নিচের হিটিং উপাদান আলাদাভাবে ৩৫০°C পর্যন্ত নিয়ন্ত্রণ করা যায়।
  </p>
  <div class="my-4 rounded-xl bg-orange-50/70 p-4 border border-orange-200">
    <h4 class="font-bold text-orange-900 text-sm mb-1">মূল বৈশিষ্ট্য ও স্পেসিফিকেশন:</h4>
    <ul class="list-disc pl-5 text-xs text-orange-800 space-y-1">
      <li><strong>ক্যাপাসিটি:</strong> ২ ডেক, ৪ ট্রে (প্রতি ঘণ্টায় ৮০-১০০ কেজি বেকিং আউটপুট)</li>
      <li><strong>উপাদান:</strong> ফুড গ্রেড SUS 304 প্রিমিয়াম স্টেইনলেস স্টীল</li>
      <li><strong>তাপমাত্রা রেঞ্জ:</strong> ২০°C থেকে ৩৫০°C স্বাধীন ডিজিটাল কন্ট্রোল</li>
      <li><strong>পাওয়ার:</strong> ১৩.৬ কিলোওয়াট, ৩৮০ ভোল্ট ৩-ফেজ</li>
      <li><strong>নিরাপত্তা:</strong> ডাবল-লেয়ার হিট রেজিস্ট্যান্ট টেম্পার্ড গ্লাস ও অটো টাইমার</li>
      <li><strong>ওয়ারেন্টি:</strong> ২ বছর কম্প্রিহেনসিভ পার্টস ও সার্ভিস ওয়ারেন্টি</li>
    </ul>
  </div>
</div>`,
    stockQuantity: 8,
    categoryId: "57652609-b18d-45d9-9814-51c0974339bf", // Food Processing Equipment
    regularPrice: 340000,
    salePrice: 310000,
    flashSalePrice: 298000,
    images: [
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&auto=format&fit=crop&q=80",
    ],
    rating: 4.9,
    reviewsCount: 22,
    unitsSold: 18,
    reviewSnippet: "কেক, বিস্কুট আর পাউরুটি একদম পারফেক্ট ও সমভাবে বেক হয়। গ্যাস সাশ্রয়ী ও প্রিমিয়াম বিল্ড।",
    attributes: {
      machineryType: "Commercial Double-Deck Bakery Convection Oven",
      brand: "Sinmag",
      modelNumber: "SM-602T",
      powerRating: "13.6 kW Heating Power",
      powerSource: "Electric Motor (3-Phase 380V/440V)",
      voltagePhase: "380V 3-Phase / 50Hz",
      outputCapacity: "80-100 kg/hr (4 Baking Trays 400x600mm)",
      contactMaterial: "Food Grade SUS 304 Stainless Steel",
      automationGrade: "Semi-Automatic",
      operatingSpecs: "20°C - 350°C Microcomputer Temperature Control",
      dimensions: "1650 x 850 x 1400 mm, 280 kg",
      certification: "ISO 22000 (Food Safety) & CE Certified",
      warrantyPeriod: "2 Years Comprehensive Warranty",
      customSpecs: [
        { key: "Tray Capacity", value: "4 Trays (400 x 600 mm)" },
        { key: "Steam Function", value: "Built-in High-Pressure Steam Spray" },
      ],
    },
  },

  // 5. Vertical High-Pressure Steam Autoclave Sterilizer 50 Liters
  {
    title: "৫০ লিটার ভার্টিকাল হাই-প্রেসার স্টিম অটোক্লেভ | Vertical Steam Autoclave Sterilizer 50L",
    sku: "MACH-BIO-BKQB50",
    slug: "vertical-high-pressure-steam-autoclave-sterilizer-50l-biobase",
    shortDescription:
      "মেডিকেল গ্রেড SUS 304 স্টেইনলেস স্টীল চেম্বার, ডিজিটাল মাইক্রোপ্রসেসর কন্ট্রোল ও অটো-ড্রেন সহ ৫০ লিটার হসপিটাল ও ল্যাবরেটরি অটোক্লেভ স্টেরিলাইজার।",
    descriptionHtml: `
<div class="space-y-4 text-slate-700 leading-relaxed">
  <h3 class="text-lg font-bold text-slate-900 border-b pb-2">বায়োবেস ৫০ লিটার অটোক্লেভ স্টেরিলাইজারের বিবরণ:</h3>
  <p>
    <strong>Biobase BKQ-B50II Vertical High-Pressure Autoclave</strong> হাসপাতাল, ক্লিনিক ও ল্যাবরেটরির সার্জিক্যাল সামগ্রী, কাচের টেস্টটিউব এবং মেডিকেয়ার ইকুইপমেন্ট সম্পূর্ণ জীবাণুমুক্ত করার জন্য অত্যন্ত নির্ভরযোগ্য। ১৩৪°C তাপমাত্রা এবং ০.২২ MPa উচ্চচাপে এটি শতভাগ ব্যাকটেরিয়া ও ভাইরাস ধ্বংস করে।
  </p>
  <div class="my-4 rounded-xl bg-cyan-50/70 p-4 border border-cyan-200">
    <h4 class="font-bold text-cyan-900 text-sm mb-1">মূল বৈশিষ্ট্য ও স্পেসিফিকেশন:</h4>
    <ul class="list-disc pl-5 text-xs text-cyan-800 space-y-1">
      <li><strong>চেম্বার ভলিউম:</strong> ৫০ লিটার (ব্যাস ৩৮৬ মিমি x উচ্চতা ৫১৫ মিমি)</li>
      <li><strong>স্টেরিলাইজেশন রেঞ্জ:</strong> ১০৫°C থেকে ১৩৪°C (প্রেসার ০.২২ MPa)</li>
      <li><strong>উপাদান:</strong> মেডিকেল গ্রেড SUS 304 স্টেইনলেস স্টীল</li>
      <li><strong>ডিসপ্লে ও কন্ট্রোল:</strong> ডিজিটাল এলইডি ডিসপ্লে ও ওয়ান-টাচ প্রেসার কন্ট্রোল</li>
      <li><strong>সার্টিফিকেশন:</strong> CE 0123 Medical Device & ISO 13485 সার্টিফাইড</li>
      <li><strong>ওয়ারেন্টি:</strong> ২ বছর কম্প্রিহেনসিভ ওয়ারেন্টি ও ফ্রি ক্যালিব্রেশন সাপোর্ট</li>
    </ul>
  </div>
</div>`,
    stockQuantity: 10,
    categoryId: "07ccfef6-fa1f-4ff9-b80c-22468e457529", // Hospital, Medical & Laboratory Equipment
    regularPrice: 220000,
    salePrice: 195000,
    flashSalePrice: 189000,
    images: [
      "https://images.unsplash.com/photo-1583912267670-6575ad4736f8?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=800&auto=format&fit=crop&q=80",
    ],
    rating: 4.9,
    reviewsCount: 16,
    unitsSold: 24,
    reviewSnippet: "হাসপাতালের ওটি ও ল্যাবের জন্য সেরা অটোক্লেভ। প্রেসার লকিং সিস্টেম খুব নিরাপদ।",
    attributes: {
      machineryType: "Vertical Steam Autoclave Sterilizer",
      brand: "Biobase",
      modelNumber: "BKQ-B50II",
      outputCapacity: "50 Liters Chamber Volume (Dia 386 x 515 mm)",
      powerRating: "AC 220V 50Hz, 3.5 kW",
      operatingSpecs: "105°C - 134°C (0.22 MPa Operating Pressure)",
      sterilizationMethod: "High-Pressure Steam (Autoclave)",
      displayInterface: "Digital LED Display with Membrane Keys",
      contactMaterial: "SUS 304 Stainless Steel Chamber",
      dimensions: "520 x 520 x 1100 mm, 75 kg",
      certification: "CE Medical (CE 0123 / CE 0197) & ISO 13485",
      warrantyPeriod: "2 Years Comprehensive Warranty",
      customSpecs: [
        { key: "Chamber Material", value: "Medical Grade SUS 304 Stainless Steel" },
        { key: "Safety Interlock", value: "Pressure Safety Lock & Over-temperature Cutoff" },
      ],
    },
  },
];

async function main() {
  console.log("🚀 Starting seeding for Industrial, Commercial Equipment & Machinery Products...");

  // Approved vendor from database
  const vendor = await prisma.vendor.findFirst({
    where: {
      status: "APPROVED",
    },
  });

  if (!vendor) {
    throw new Error("No approved vendor found to associate seeded products with.");
  }
  console.log(`👤 Using approved vendor: ${vendor.storeName} (ID: ${vendor.id})`);

  const now = new Date();
  const flashSaleStart = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
  const flashSaleEnd = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const newArrivalStart = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
  const newArrivalEnd = new Date(now.getTime() + 25 * 24 * 60 * 60 * 1000);

  for (let i = 0; i < industrialProductsToSeed.length; i++) {
    const item = industrialProductsToSeed[i];

    // Check if product exists by SKU or slug
    const existingProduct = await prisma.product.findFirst({
      where: {
        OR: [{ sku: item.sku }, { slug: item.slug }],
      },
    });

    if (existingProduct) {
      console.log(`🔄 Updating existing product: ${item.title}`);
      await prisma.product.update({
        where: { id: existingProduct.id },
        data: {
          title: item.title,
          shortDescription: item.shortDescription,
          description: item.descriptionHtml.trim(),
          stockQuantity: item.stockQuantity,
          images: item.images,
          categoryId: item.categoryId,
          attributes: item.attributes as any,
          pricing: {
            upsert: {
              create: {
                customerRegularPrice: item.regularPrice,
                customerSalePrice: item.salePrice,
                sellerRegularPrice: Math.round(item.regularPrice * 0.88),
                sellerSalePrice: Math.round(item.salePrice * 0.88),
                affiliateCommissionType: "PERCENTAGE",
                affiliateCommissionValue: 4,
              },
              update: {
                customerRegularPrice: item.regularPrice,
                customerSalePrice: item.salePrice,
                sellerRegularPrice: Math.round(item.regularPrice * 0.88),
                sellerSalePrice: Math.round(item.salePrice * 0.88),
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
          categoryId: item.categoryId,
          vendorId: vendor.id,
          attributes: item.attributes as any,
          pricing: {
            create: {
              customerRegularPrice: item.regularPrice,
              customerSalePrice: item.salePrice,
              sellerRegularPrice: Math.round(item.regularPrice * 0.88),
              sellerSalePrice: Math.round(item.salePrice * 0.88),
              affiliateCommissionType: "PERCENTAGE",
              affiliateCommissionValue: 4,
            },
          },
          flashSaleAttribute: {
            create: {
              flashSalePrice: item.flashSalePrice,
              flashSaleStock: Math.max(1, Math.round(item.stockQuantity * 0.4)),
              soldCount: Math.round(item.unitsSold * 0.3),
              startTime: flashSaleStart,
              endTime: flashSaleEnd,
              discountBadge: "Industrial Deal",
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
              salesBadge: "Heavy Machinery",
              isExpressEligible: true,
            },
          },
          featuredAttribute: {
            create: {
              featuredBadgeText: "ইন্ডাস্ট্রিয়াল ইকুইপমেন্ট",
              bannerImage: item.images[0],
              displayOrder: i + 1,
            },
          },
          newArrivalAttribute: {
            create: {
              badgeText: "New Machinery",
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

  console.log("🎉 Successfully seeded 5 Industrial, Commercial Equipment & Machinery Products!");
}

main()
  .catch((err) => {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
