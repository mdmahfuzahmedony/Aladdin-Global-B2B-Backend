// import { Response } from "express";
// import type { Prisma } from "@prisma/client";

// import { prisma } from "../config/prisma";

// import { AuthRequest } from "../middleware/auth-middleware";

// type IncomingCategory = {

//   name: string;

//   image?: string;

//   icon?: string;

//   children?: IncomingCategory[];

// };

// type AdminCategoryRow = Prisma.CategoryGetPayload<{
//   select: {
//     id: true;
//     name: true;
//     slug: true;
//     type: true;
//     fieldsConfig: true;
//     parentId: true;
//     image: true;
//     icon: true;
//     sortOrder: true;
//   };
// }>;

// type MainCategoryRow = Prisma.CategoryGetPayload<{
//   select: {
//     id: true;
//     name: true;
//     slug: true;
//     image: true;
//     icon: true;
//     parentId: true;
//     sortOrder: true;
//     _count: {
//       select: {
//         products: true;
//       };
//     };
//   };
// }>;

// class DuplicateCategoryNameError extends Error {}

// function isCategoryUniqueConstraintError(err: unknown): boolean {

//   return (

//     typeof err === "object" &&

//     err !== null &&

//     "code" in err &&

//     err.code === "P2002"

//   );

// }

// async function ensureCategoryNameAvailable(

//   name: string,

//   parentId: string | null,

//   excludeCategoryId?: string,

// ): Promise<void> {

//   const existing = await prisma.category.findFirst({

//     where: {

//       name: {

//         equals: name,

//         mode: "insensitive",

//       },

//       parentId,

//       ...(excludeCategoryId ? { id: { not: excludeCategoryId } } : {}),

//     },

//     select: {

//       id: true,

//     },

//   });

//   if (existing) {

//     throw new DuplicateCategoryNameError(`Category "${name}" already exists.`);

//   }

// }

// function generateSlug(name: string): string {

//   const baseSlug = name

//     .toLowerCase()

//     .replace(/[^a-z0-9]+/g, "-")

//     .replace(/(^-|-$)+/g, "");

//   const randomSuffix = Math.random().toString(36).substring(2, 7);

//   return `${baseSlug || "category"}-${randomSuffix}`;

// }

// function generateCategorySlug(name: string, parentSlug?: string): string {

//   return generateSlug(parentSlug ? `${parentSlug}-${name}` : name);

// }

// async function getNextSortOrder(

//   parentId: string | null,

// ): Promise<number> {

//   const lastCategory = await prisma.category.findFirst({

//     where: {

//       parentId,

//     },

//     orderBy: [

//       { sortOrder: "desc" },

//       { name: "desc" },

//     ],

//     select: {

//       sortOrder: true,

//     },

//   });

//   return (lastCategory?.sortOrder ?? 0) + 1;

// }

// async function createCategoryRecursive(

//   node: IncomingCategory,

//   parentId: string | null,

//   parentSlug?: string,

// ) {

//   const cleanName = String(node.name || "").trim();

//   if (!cleanName) {

//     throw new Error("Category name is required");

//   }

//   await ensureCategoryNameAvailable(cleanName, parentId);

//   const sortOrder = await getNextSortOrder(parentId);

//   const created = await prisma.category.create({

//     data: {

//       name: cleanName,

//       slug: generateCategorySlug(cleanName, parentSlug),

//       parentId,

//       sortOrder,

//       image: String(node.image || "").trim() || null,

//       icon: parentId === null ? String(node.icon || "").trim() || null : null,

//     },

//   });

//   if (Array.isArray(node.children)) {

//     for (const child of node.children) {

//       await createCategoryRecursive(child, created.id, created.slug);

//     }

//   }

//   return created;

// }

// export async function bulkCreateCategories(

//   req: AuthRequest,

//   res: Response,

// ) {

//   try {

//     const { categories } = req.body as {

//       categories: IncomingCategory[];

//     };

//     if (!Array.isArray(categories) || categories.length === 0) {

//       return res.status(400).json({

//         success: false,

//         error: "কোনো category দেওয়া হয়নি",

//       });

//     }

//     for (const root of categories) {

//       await createCategoryRecursive(root, null);

//     }

//     return res.status(201).json({

//       success: true,

//       message: "Categories created successfully.",

//     });

//   } catch (err: any) {

//     console.error("Bulk category create error:", err);

//     const duplicateError =

//       err instanceof DuplicateCategoryNameError ||

//       isCategoryUniqueConstraintError(err);

//     return res.status(duplicateError ? 409 : 500).json({

//       success: false,

//       error: err instanceof DuplicateCategoryNameError

//         ? err.message

//         : duplicateError

//           ? "Category already exists."

//           : err?.message || "সেভ করা যায়নি",

//     });

//   }

// }

// export async function deleteCategory(

//   req: AuthRequest,

//   res: Response,

// ) {

//   try {

//     const id = String(req.params.id || "").trim();

//     if (!id) {

//       return res.status(400).json({

//         success: false,

//         error: "Category id is required",

//       });

//     }

//     const category = await prisma.category.findUnique({

//       where: { id },

//       select: {

//         id: true,

//         name: true,

//       },

//     });

//     if (!category) {

//       return res.status(404).json({

//         success: false,

//         error: "Category পাওয়া যায়নি",

//       });

//     }

//     await prisma.category.delete({

//       where: { id },

//     });

//     return res.status(200).json({

//       success: true,

//       message: `Category "${category.name}" deleted successfully.`,

//       data: {

//         id: category.id,

//         name: category.name,

//       },

//     });

//   } catch (err: any) {

//     console.error("Delete category error:", err);

//     return res.status(500).json({

//       success: false,

//       error: err?.message || "Category delete করা যায়নি",

//     });

//   }

// }

// export async function getCategories(

//   req: AuthRequest,

//   res: Response,

// ) {

//   try {

//     const categories: AdminCategoryRow[] = await prisma.category.findMany({

//       select: {

//         id: true,

//         name: true,

//         slug: true,

//         type: true,

//         fieldsConfig: true,

//         parentId: true,

//         image: true,

//         icon: true,

//         sortOrder: true,

//       },

//     });

//     // Root category আগে; এরপর parent group এবং manual order

//    categories.sort((a: (typeof categories)[number], b: (typeof categories)[number]) => {

//       if (a.parentId === null && b.parentId !== null) return -1;

//       if (a.parentId !== null && b.parentId === null) return 1;

//       if (a.parentId !== b.parentId) {

//         return String(a.parentId ?? "").localeCompare(

//           String(b.parentId ?? ""),

//         );

//       }

//       return (

//         a.sortOrder - b.sortOrder ||

//         a.name.localeCompare(b.name)

//       );

//     });

//     return res.status(200).json({

//       success: true,

//       count: categories.length,

//       data: categories,

//     });

//   } catch (err: any) {

//     console.error("Get categories error:", err);

//     return res.status(500).json({

//       success: false,

//       error: err?.message || "Categories fetch করা যায়নি",

//     });

//   }

// }

// export async function createCategory(

//   req: AuthRequest,

//   res: Response,

// ) {

//   try {

//     const { name, parentId, image, icon } = req.body;

//     const cleanName = String(name || "").trim();

//     if (!cleanName) {

//       return res.status(400).json({

//         success: false,

//         error: "Category name is required",

//       });

//     }

//     let cleanParentId: string | null = null;

//     let cleanParentSlug: string | undefined;

//     if (parentId) {

//       cleanParentId = String(parentId).trim();

//       const parent = await prisma.category.findUnique({

//         where: { id: cleanParentId },

//         select: { id: true, slug: true },

//       });

//       if (!parent) {

//         return res.status(404).json({

//           success: false,

//           error: "Parent category not found.",

//         });

//       }

//       cleanParentSlug = parent.slug;

//     }

//     await ensureCategoryNameAvailable(cleanName, cleanParentId);

//     const sortOrder = await getNextSortOrder(cleanParentId);

//     const category = await prisma.category.create({

//       data: {

//         name: cleanName,

//         slug: generateCategorySlug(cleanName, cleanParentSlug),

//         parentId: cleanParentId,

//         sortOrder,

//         image: String(image || "").trim() || null,

//         icon: cleanParentId === null ? String(icon || "").trim() || null : null,

//       },

//     });

//     return res.status(201).json({

//       success: true,

//       message: "Category created successfully.",

//       data: category,

//     });

//   } catch (err: any) {

//     console.error("Create category error:", err);

//     const duplicateError =

//       err instanceof DuplicateCategoryNameError ||

//       isCategoryUniqueConstraintError(err);

//     return res.status(duplicateError ? 409 : 500).json({

//       success: false,

//       error: err instanceof DuplicateCategoryNameError

//         ? err.message

//         : duplicateError

//           ? "Category already exists."

//           : err?.message || "Category create করা যায়নি",

//     });

//   }

// }

// export async function updateCategory(
//   req: AuthRequest,
//   res: Response,
// ) {
//   try {
//     const id = String(req.params.id || "").trim();
//     const hasName = typeof req.body?.name === "string";
//     const hasIcon = Object.prototype.hasOwnProperty.call(req.body ?? {}, "icon");

//     if (!id || (!hasName && !hasIcon)) {
//       return res.status(400).json({
//         success: false,
//         error: "Category id, name or icon is required.",
//       });
//     }

//     const existingCategory = await prisma.category.findUnique({
//       where: { id },
//       select: {
//         id: true,
//         name: true,
//         slug: true,
//         parentId: true,
//         parent: {
//           select: { slug: true },
//         },
//       },
//     });

//     if (!existingCategory) {
//       return res.status(404).json({
//         success: false,
//         error: "Category পাওয়া যায়নি",
//       });
//     }

//     const cleanName = hasName
//       ? String(req.body.name).trim()
//       : existingCategory.name;

//     if (!cleanName) {
//       return res.status(400).json({
//         success: false,
//         error: "Category name দিতে হবে।",
//       });
//     }

//     const nameChanged = existingCategory.name !== cleanName;

//     if (nameChanged) {
//       await ensureCategoryNameAvailable(
//         cleanName,
//         existingCategory.parentId,
//         existingCategory.id,
//       );
//     }

//     const cleanIcon =
//       req.body.icon === null || req.body.icon === ""
//         ? null
//         : typeof req.body.icon === "string"
//           ? req.body.icon.trim() || null
//           : undefined;

//     if (hasIcon && cleanIcon === undefined) {
//       return res.status(400).json({
//         success: false,
//         error: "Invalid category icon.",
//       });
//     }

//     const category = await prisma.category.update({
//       where: { id },
//       data: {
//         ...(hasName ? { name: cleanName } : {}),
//         ...(nameChanged
//           ? {
//               slug: generateCategorySlug(
//                 cleanName,
//                 existingCategory.parent?.slug,
//               ),
//             }
//           : {}),
//         ...(hasIcon && existingCategory.parentId === null
//           ? { icon: cleanIcon ?? null }
//           : {}),
//       },
//     });

//     return res.status(200).json({
//       success: true,
//       message: "Category updated successfully.",
//       data: category,
//     });
//   } catch (err: any) {
//     console.error("Update category error:", err);

//     const duplicateError =
//       err instanceof DuplicateCategoryNameError ||
//       isCategoryUniqueConstraintError(err);

//     if (err?.code === "P2025") {
//       return res.status(404).json({
//         success: false,
//         error: "Category পাওয়া যায়নি",
//       });
//     }

//     return res.status(duplicateError ? 409 : 500).json({
//       success: false,
//       error: err instanceof DuplicateCategoryNameError
//         ? err.message
//         : duplicateError
//           ? "Category already exists."
//           : err?.message || "Category update করা যায়নি",
//     });
//   }
// }

// export async function updateCategoryImage(

//   req: AuthRequest,

//   res: Response,

// ) {

//   try {

//     const id = String(req.params.id || "").trim();

//     const image =

//       typeof req.body?.image === "string" ? req.body.image.trim() : "";

//     if (!id || !image) {

//       return res.status(400).json({

//         success: false,

//         error: "Category id and image are required.",

//       });

//     }

//     const category = await prisma.category.update({

//       where: { id },

//       data: { image },

//       select: {

//         id: true,

//         name: true,

//         image: true,

//       },

//     });

//     return res.status(200).json({

//       success: true,

//       message: "Category image updated successfully.",

//       data: category,

//     });

//   } catch (err: any) {

//     console.error("Update category image error:", err);

//     if (err?.code === "P2025") {

//       return res.status(404).json({

//         success: false,

//         error: "Category পাওয়া যায়নি",

//       });

//     }

//     return res.status(500).json({

//       success: false,

//       error: err?.message || "Category image update করা যায়নি",

//     });

//   }

// }

// export async function getMainCategoriesWithProductCount(

//   req: AuthRequest,

//   res: Response,

// ) {

//   try {

//     const categories: MainCategoryRow[] = await prisma.category.findMany({

//       select: {

//         id: true,

//         name: true,

//         slug: true,

//         image: true,

//         icon: true,

//         parentId: true,

//         sortOrder: true,

//         _count: {

//           select: {

//             products: true,

//           },

//         },

//       },

//       orderBy: [

//         { sortOrder: "asc" },

//         { name: "asc" },

//       ],

//     });

//     type CategoryMapItem = {

//       id: string;

//       name: string;

//       slug: string;

//       image: string | null;

//       icon: string | null;

//       parentId: string | null;

//       sortOrder: number;

//       productCount: number;

//       children: string[];

//     };

//     const categoryMap = new Map<string, CategoryMapItem>();

//     for (const category of categories) {

//       categoryMap.set(category.id, {

//         id: category.id,

//         name: category.name,

//         slug: category.slug,

//         image: category.image,

//         icon: category.icon,

//         parentId: category.parentId,

//         sortOrder: category.sortOrder,

//         productCount: category._count.products,

//         children: [],

//       });

//     }

//     // Build parent-child relationships

//     for (const category of categories) {

//       if (category.parentId) {

//         const parent = categoryMap.get(category.parentId);

//         if (parent) {

//           parent.children.push(category.id);

//         }

//       }

//     }

//     // Sort children within each parent

//     function sortChildren(parent: CategoryMapItem): void {

//       parent.children.sort((idA, idB) => {

//         const a = categoryMap.get(idA)!;

//         const b = categoryMap.get(idB)!;

//         return (

//           a.sortOrder - b.sortOrder ||

//           a.name.localeCompare(b.name)

//         );

//       });

//       for (const childId of parent.children) {

//         const child = categoryMap.get(childId);

//         if (child) {

//           sortChildren(child);

//         }

//       }

//     }

//     const rootCategories = categories

//       .filter((category) => category.parentId === null)

//       .map((category) => categoryMap.get(category.id)!)

//       .sort(

//         (a, b) =>

//           a.sortOrder - b.sortOrder ||

//           a.name.localeCompare(b.name),

//       );

//     for (const root of rootCategories) {

//       sortChildren(root);

//     }

//     // Count products in this category and its descendants

//     function getTotalProductCount(

//       categoryId: string,

//       visited: Set<string> = new Set(),

//     ): number {

//       if (visited.has(categoryId)) return 0;

//       visited.add(categoryId);

//       const category = categoryMap.get(categoryId);

//       if (!category) return 0;

//       let total = category.productCount;

//       for (const childId of category.children) {

//         total += getTotalProductCount(childId, visited);

//       }

//       return total;

//     }

//     // Build nested category tree

//     function buildTree(

//       categoryId: string,

//       visited: Set<string> = new Set(),

//     ): any {

//       if (visited.has(categoryId)) return null;

//       const category = categoryMap.get(categoryId);

//       if (!category) return null;

//       const nextVisited = new Set(visited);

//       nextVisited.add(categoryId);

//       return {

//         id: category.id,

//         name: category.name,

//         slug: category.slug,

//         image: category.image,

//         icon: category.icon,

//         parentId: category.parentId,

//         sortOrder: category.sortOrder,

//         productCount: getTotalProductCount(categoryId),

//         children: category.children

//           .map((childId) => buildTree(childId, nextVisited))

//           .filter(Boolean),

//       };

//     }

//     const data = rootCategories.map((category) =>

//       buildTree(category.id),

//     );

//     return res.status(200).json({

//       success: true,

//       count: data.length,

//       data,

//     });

//   } catch (err: any) {

//     console.error("Get main categories error:", err);

//     return res.status(500).json({

//       success: false,

//       error: err?.message || "Categories fetch করা যায়নি",

//     });

//   }

// }

// export async function reorderCategories(

//   req: AuthRequest,

//   res: Response,

// ) {

//   try {

//     const { parentId, categoryIds } = req.body as {

//       parentId: string | null;

//       categoryIds: string[];

//     };

//     if (

//       !Array.isArray(categoryIds) ||

//       categoryIds.length === 0 ||

//       categoryIds.some((id) => typeof id !== "string" || !id.trim()) ||

//       new Set(categoryIds).size !== categoryIds.length

//     ) {

//       return res.status(400).json({

//         success: false,

//         error: "Valid categoryIds দিতে হবে।",

//       });

//     }

//     const normalizedParentId = parentId || null;

//     const existing = await prisma.category.findMany({

//       where: {

//         id: { in: categoryIds },

//       },

//       select: {

//         id: true,

//         parentId: true,

//       },

//     });

//     if (

//       existing.length !== categoryIds.length ||

//       existing.some(

//         (item) => item.parentId !== normalizedParentId,

//       )

//     ) {

//       return res.status(400).json({

//         success: false,

//         error: "Category list-এ invalid parent বা category আছে।",

//       });

//     }

//     await prisma.$transaction(

//       categoryIds.map((id, index) =>

//         prisma.category.update({

//           where: { id },

//           data: { sortOrder: index + 1 },

//         }),

//       ),

//     );

//     return res.status(200).json({

//       success: true,

//       message: "Category order saved successfully.",

//     });

//   } catch (err: any) {

//     console.error("Reorder categories error:", err);

//     return res.status(500).json({

//       success: false,

//       error: err?.message || "Category order save করা যায়নি।",

//     });

//   }

// }



import { Response } from "express";
import type { Prisma } from "@prisma/client";

import { prisma } from "../config/prisma";
import { AuthRequest } from "../middleware/auth-middleware";

// =====================================================
// TYPES
// =====================================================

type IncomingCategory = {
  name: string;
  image?: string;
  icon?: string;
  children?: IncomingCategory[];
};

type AdminCategoryRow = Prisma.CategoryGetPayload<{
  select: {
    id: true;
    name: true;
    slug: true;
    type: true;
    fieldsConfig: true;
    parentId: true;
    image: true;
    icon: true;
    sortOrder: true;
  };
}>;

type MainCategoryRow = Prisma.CategoryGetPayload<{
  select: {
    id: true;
    name: true;
    slug: true;
    image: true;
    icon: true;
    parentId: true;
    sortOrder: true;
    _count: {
      select: {
        products: true;
      };
    };
  };
}>;

// =====================================================
// CATEGORY ICON MAPPING
// =====================================================

function normalizeCategoryName(name: string): string {
  return String(name || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\u0980-\u09FF]+/g, " ")
    .trim();
}

function getDefaultCategoryIcon(name: string): string {
  const value = ` ${normalizeCategoryName(name)} `;

  const rules: [string[], string][] = [
    [["bread", "breads", "loaf", "loaves", "রুটি"], "wheat"],

    [["bakery", "bakeries", "cake", "cakes", "pastry", "pastries", "বেকারি", "কেক"], "cake"],

    [["beverage", "beverages", "drink", "drinks", "juice", "juices", "soda", "water", "পানীয়", "জুস"], "cup-soda"],

    [["coffee", "coffees", "tea", "কফি", "চা"], "coffee"],

    [["egg", "eggs", "ডিম"], "egg"],

    [["dairy", "milk", "cheese", "cheeses", "yogurt", "yogurts", "দুধ", "দুগ্ধ", "চিজ"], "milk"],

    [["fish", "fishes", "seafood", "মাছ", "সামুদ্রিক"], "fish"],

    [["meat", "meats", "chicken", "beef", "poultry", "মাংস", "মুরগি", "গরুর"], "drumstick"],

    [["fruit", "fruits", "vegetable", "vegetables", "produce", "ফল", "সবজি", "শাক"], "carrot"],

    [["snack", "snacks", "cookie", "cookies", "biscuit", "biscuits", "chocolate", "স্ন্যাক", "বিস্কুট"], "cookie"],

    [["frozen", "ice cream", "হিমায়িত", "আইসক্রিম"], "snowflake"],

    [["grain", "grains", "rice", "flour", "wheat", "cereal", "cereals", "চাল", "আটা", "শস্য"], "wheat"],

    [["cooking", "oil", "oils", "spice", "spices", "condiment", "condiments", "রান্না", "তেল", "মসলা"], "utensils"],

    [["footwear", "shoe", "shoes", "sandal", "sandals", "boot", "boots", "sneaker", "sneakers", "জুতা"], "footprints"],

    [["watch", "clock", "ঘড়ি"], "watch"],

    [["bag", "backpack", "luggage", "ব্যাগ"], "backpack"],

    [["fashion", "clothing", "apparel", "garment", "dress", "পোশাক", "ফ্যাশন", "জামা"], "shirt"],

    [["electronics", "electronic", "mobile", "phone", "laptop", "computer", "gadget", "ইলেকট্রনিক", "মোবাইল", "ফোন", "কম্পিউটার", "গ্যাজেট"], "smartphone"],

    [["grocery", "food", "supermarket", "মুদি", "খাবার", "ফুড", "গ্রোসারি"], "shopping-basket"],

    [["beauty", "cosmetic", "skincare", "makeup", "সৌন্দর্য", "কসমেটিক"], "sparkles"],

    [["health", "medical", "medicine", "pharmacy", "স্বাস্থ্য", "মেডিকেল", "ওষুধ", "ফার্মেসি"], "heart-pulse"],

    [["home", "furniture", "decor", "kitchen", "বাড়ি", "হোম", "ফার্নিচার", "রান্নাঘর"], "house"],

    [["automotive", "automobile", "car", "vehicle", "motorcycle", "bike", "গাড়ি", "অটোমোবাইল", "মোটরসাইকেল"], "car"],

    [["book", "books", "stationery", "education", "বই", "স্টেশনারি", "শিক্ষা"], "book-open"],

    [["sports", "sport", "fitness", "gym", "খেলা", "স্পোর্টস", "ফিটনেস"], "dumbbell"],

    [["travel", "tour", "hotel", "flight", "ট্রাভেল", "ভ্রমণ"], "plane"],

    [["jewelry", "jewellery", "gold", "diamond", "জুয়েলারি", "গহনা"], "gem"],

    [["baby", "kids", "toy", "toys", "শিশু", "বাচ্চা", "খেলনা"], "baby"],

    [["pet", "pets", "animal", "পোষা", "প্রাণী"], "paw-print"],

    [["office", "business", "corporate", "অফিস", "ব্যবসা"], "briefcase-business"],

    [["tool", "tools", "hardware", "টুলস", "হার্ডওয়্যার"], "wrench"],

    [["game", "gaming", "video game", "গেম", "গেমিং"], "gamepad-2"],
  ];

  const matchedRule = rules.find(([keywords]) =>
    keywords.some((keyword) =>
      value.includes(` ${normalizeCategoryName(keyword)} `)
    )
  );

  return matchedRule?.[1] ?? "shopping-bag";
}

// =====================================================
// HELPERS
// =====================================================

class DuplicateCategoryNameError extends Error {}

function isCategoryUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    err.code === "P2002"
  );
}

async function ensureCategoryNameAvailable(
  name: string,
  parentId: string | null,
  excludeCategoryId?: string
): Promise<void> {
  const existing = await prisma.category.findFirst({
    where: {
      name: {
        equals: name,
        mode: "insensitive",
      },
      parentId,
      ...(excludeCategoryId
        ? { id: { not: excludeCategoryId } }
        : {}),
    },
    select: {
      id: true,
    },
  });

  if (existing) {
    throw new DuplicateCategoryNameError(
      `Category "${name}" already exists.`
    );
  }
}

function generateSlug(name: string): string {
  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  const randomSuffix = Math.random()
    .toString(36)
    .substring(2, 7);

  return `${baseSlug || "category"}-${randomSuffix}`;
}

function generateCategorySlug(
  name: string,
  parentSlug?: string
): string {
  return generateSlug(
    parentSlug ? `${parentSlug}-${name}` : name
  );
}

async function getNextSortOrder(
  parentId: string | null
): Promise<number> {
  const lastCategory = await prisma.category.findFirst({
    where: { parentId },
    orderBy: [
      { sortOrder: "desc" },
      { name: "desc" },
    ],
    select: {
      sortOrder: true,
    },
  });

  return (lastCategory?.sortOrder ?? 0) + 1;
}

// =====================================================
// RECURSIVE CATEGORY CREATE
// =====================================================

async function createCategoryRecursive(
  node: IncomingCategory,
  parentId: string | null,
  parentSlug?: string
) {
  const cleanName = String(node.name || "").trim();

  if (!cleanName) {
    throw new Error("Category name is required");
  }

  await ensureCategoryNameAvailable(cleanName, parentId);

  const sortOrder = await getNextSortOrder(parentId);

  const isMainCategory = parentId === null;

  const manualIcon = String(node.icon || "").trim();

  const finalIcon = isMainCategory
    ? manualIcon || getDefaultCategoryIcon(cleanName)
    : null;

  const created = await prisma.category.create({
    data: {
      name: cleanName,
      slug: generateCategorySlug(cleanName, parentSlug),
      parentId,
      sortOrder,

      image: String(node.image || "").trim() || null,

      // শুধু Main Category-তে Icon থাকবে
      icon: finalIcon,
    },
  });

  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      await createCategoryRecursive(
        child,
        created.id,
        created.slug
      );
    }
  }

  return created;
}

// =====================================================
// BULK CREATE CATEGORIES
// =====================================================

export async function bulkCreateCategories(
  req: AuthRequest,
  res: Response
) {
  try {
    const { categories } = req.body as {
      categories: IncomingCategory[];
    };

    if (!Array.isArray(categories) || categories.length === 0) {
      return res.status(400).json({
        success: false,
        error: "কোনো category দেওয়া হয়নি",
      });
    }

    await prisma.$transaction(async (tx) => {
      async function createRecursive(
        node: IncomingCategory,
        parentId: string | null,
        parentSlug?: string
      ) {
        const cleanName = String(node.name || "").trim();

        if (!cleanName) {
          throw new Error("Category name is required");
        }

        const existing = await tx.category.findFirst({
          where: {
            name: {
              equals: cleanName,
              mode: "insensitive",
            },
            parentId,
          },
          select: { id: true },
        });

        if (existing) {
          throw new DuplicateCategoryNameError(
            `Category "${cleanName}" already exists.`
          );
        }

        const last = await tx.category.findFirst({
          where: { parentId },
          orderBy: [
            { sortOrder: "desc" },
            { name: "desc" },
          ],
          select: { sortOrder: true },
        });

        const isMainCategory = parentId === null;

        const manualIcon = String(node.icon || "").trim();

        const created = await tx.category.create({
          data: {
            name: cleanName,
            slug: generateCategorySlug(cleanName, parentSlug),
            parentId,
            sortOrder: (last?.sortOrder ?? 0) + 1,
            image: String(node.image || "").trim() || null,
            icon: isMainCategory
              ? manualIcon || getDefaultCategoryIcon(cleanName)
              : null,
          },
        });

        if (Array.isArray(node.children)) {
          for (const child of node.children) {
            await createRecursive(
              child,
              created.id,
              created.slug
            );
          }
        }

        return created;
      }

      for (const root of categories) {
        await createRecursive(root, null);
      }
    });

    return res.status(201).json({
      success: true,
      message: "Categories created successfully.",
    });
  } catch (err: any) {
    console.error("Bulk category create error:", err);

    const duplicateError =
      err instanceof DuplicateCategoryNameError ||
      isCategoryUniqueConstraintError(err);

    return res.status(duplicateError ? 409 : 500).json({
      success: false,
      error:
        err instanceof DuplicateCategoryNameError
          ? err.message
          : duplicateError
            ? "Category already exists."
            : err?.message || "সেভ করা যায়নি",
    });
  }
}

// =====================================================
// DELETE CATEGORY
// =====================================================

export async function deleteCategory(
  req: AuthRequest,
  res: Response
) {
  try {
    const id = String(req.params.id || "").trim();

    if (!id) {
      return res.status(400).json({
        success: false,
        error: "Category id is required",
      });
    }

    const category = await prisma.category.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
      },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        error: "Category পাওয়া যায়নি",
      });
    }

    await prisma.category.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: `Category "${category.name}" deleted successfully.`,
      data: {
        id: category.id,
        name: category.name,
      },
    });
  } catch (err: any) {
    console.error("Delete category error:", err);

    return res.status(500).json({
      success: false,
      error: err?.message || "Category delete করা যায়নি",
    });
  }
}

// =====================================================
// GET ALL CATEGORIES
// =====================================================

export async function getCategories(
  req: AuthRequest,
  res: Response
) {
  try {
    const categories: AdminCategoryRow[] =
      await prisma.category.findMany({
        select: {
          id: true,
          name: true,
          slug: true,
          type: true,
          fieldsConfig: true,
          parentId: true,
          image: true,
          icon: true,
          sortOrder: true,
        },
      });

    categories.sort((a, b) => {
      if (a.parentId === null && b.parentId !== null) return -1;
      if (a.parentId !== null && b.parentId === null) return 1;

      if (a.parentId !== b.parentId) {
        return String(a.parentId ?? "").localeCompare(
          String(b.parentId ?? "")
        );
      }

      return (
        a.sortOrder - b.sortOrder ||
        a.name.localeCompare(b.name)
      );
    });

    return res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (err: any) {
    console.error("Get categories error:", err);

    return res.status(500).json({
      success: false,
      error: err?.message || "Categories fetch করা যায়নি",
    });
  }
}

// =====================================================
// CREATE CATEGORY
// =====================================================

export async function createCategory(
  req: AuthRequest,
  res: Response
) {
  try {
    const { name, parentId, icon, image } = req.body;

    const cleanName = String(name || "").trim();

    if (!cleanName) {
      return res.status(400).json({
        success: false,
        error: "Category name is required",
      });
    }

    let cleanParentId: string | null = null;
    let cleanParentSlug: string | undefined;

    if (parentId) {
      cleanParentId = String(parentId).trim();

      const parent = await prisma.category.findUnique({
        where: { id: cleanParentId },
        select: {
          id: true,
          slug: true,
        },
      });

      if (!parent) {
        return res.status(404).json({
          success: false,
          error: "Parent category not found.",
        });
      }

      cleanParentSlug = parent.slug;
    }

    await ensureCategoryNameAvailable(cleanName, cleanParentId);

    const sortOrder = await getNextSortOrder(cleanParentId);

    const isMainCategory = cleanParentId === null;

    const manualIcon = String(icon || "").trim();

    const finalIcon = isMainCategory
      ? manualIcon || getDefaultCategoryIcon(cleanName)
      : null;

    const category = await prisma.category.create({
      data: {
        name: cleanName,
        slug: generateCategorySlug(cleanName, cleanParentSlug),
        parentId: cleanParentId,
        sortOrder,
        image: String(image || "").trim() || null,
        icon: finalIcon,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      data: category,
    });
  } catch (err: any) {
    console.error("Create category error:", err);

    const duplicateError =
      err instanceof DuplicateCategoryNameError ||
      isCategoryUniqueConstraintError(err);

    return res.status(duplicateError ? 409 : 500).json({
      success: false,
      error:
        err instanceof DuplicateCategoryNameError
          ? err.message
          : duplicateError
            ? "Category already exists."
            : err?.message || "Category create করা যায়নি",
    });
  }
}

// =====================================================
// UPDATE CATEGORY
// =====================================================

export async function updateCategory(
  req: AuthRequest,
  res: Response
) {
  try {
    const id = String(req.params.id || "").trim();

    const hasName = typeof req.body?.name === "string";

    const hasIcon = Object.prototype.hasOwnProperty.call(
      req.body ?? {},
      "icon"
    );

    const hasImage = Object.prototype.hasOwnProperty.call(
      req.body ?? {},
      "image"
    );

    if (!id || (!hasName && !hasIcon && !hasImage)) {
      return res.status(400).json({
        success: false,
        error: "Category id, name, icon or image is required.",
      });
    }

    const existingCategory = await prisma.category.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        slug: true,
        parentId: true,
        icon: true,
        parent: {
          select: { slug: true },
        },
      },
    });

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        error: "Category পাওয়া যায়নি",
      });
    }

    const isMainCategory = existingCategory.parentId === null;

    const cleanName = hasName
      ? String(req.body.name).trim()
      : existingCategory.name;

    if (!cleanName) {
      return res.status(400).json({
        success: false,
        error: "Category name দিতে হবে।",
      });
    }

    const nameChanged = existingCategory.name !== cleanName;

    if (nameChanged) {
      await ensureCategoryNameAvailable(
        cleanName,
        existingCategory.parentId,
        existingCategory.id
      );
    }

    let finalIcon: string | null | undefined;

    if (isMainCategory) {
      if (hasIcon) {
        if (
          req.body.icon !== null &&
          typeof req.body.icon !== "string"
        ) {
          return res.status(400).json({
            success: false,
            error: "Invalid category icon.",
          });
        }

        finalIcon =
          typeof req.body.icon === "string"
            ? req.body.icon.trim() || null
            : null;
      } else if (!existingCategory.icon && nameChanged) {
        // আগে icon না থাকলে নতুন নাম অনুযায়ী default
        finalIcon = getDefaultCategoryIcon(cleanName);
      }
    } else {
      // Subcategory / Child category-তে icon থাকবে না
      finalIcon = null;
    }

    let finalImage: string | null | undefined;
    if (hasImage) {
      if (
        req.body.image !== null &&
        typeof req.body.image !== "string"
      ) {
        return res.status(400).json({
          success: false,
          error: "Invalid category image.",
        });
      }

      finalImage =
        typeof req.body.image === "string"
          ? req.body.image.trim() || null
          : null;
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(hasName ? { name: cleanName } : {}),

        ...(nameChanged
          ? {
              slug: generateCategorySlug(
                cleanName,
                existingCategory.parent?.slug
              ),
            }
          : {}),

        ...(finalIcon !== undefined
          ? { icon: finalIcon }
          : {}),

        ...(finalImage !== undefined
          ? { image: finalImage }
          : {}),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      data: category,
    });
  } catch (err: any) {
    console.error("Update category error:", err);

    const duplicateError =
      err instanceof DuplicateCategoryNameError ||
      isCategoryUniqueConstraintError(err);

    if (err?.code === "P2025") {
      return res.status(404).json({
        success: false,
        error: "Category পাওয়া যায়নি",
      });
    }

    return res.status(duplicateError ? 409 : 500).json({
      success: false,
      error:
        err instanceof DuplicateCategoryNameError
          ? err.message
          : duplicateError
            ? "Category already exists."
            : err?.message || "Category update করা যায়নি",
    });
  }
}

// =====================================================
// UPDATE CATEGORY IMAGE
// =====================================================

export async function updateCategoryImage(
  req: AuthRequest,
  res: Response
) {
  try {
    const id = String(req.params.id || "").trim();
    const rawImage = req.body?.image;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: "Category id is required.",
      });
    }

    if (rawImage !== null && rawImage !== "" && typeof rawImage !== "string") {
      return res.status(400).json({
        success: false,
        error: "Invalid category image URL.",
      });
    }

    const image =
      typeof rawImage === "string" ? rawImage.trim() || null : null;

    const category = await prisma.category.update({
      where: { id },
      data: { image },
      select: {
        id: true,
        name: true,
        slug: true,
        parentId: true,
        image: true,
        icon: true,
        sortOrder: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: image
        ? "Category image updated successfully."
        : "Category image removed successfully.",
      data: category,
    });
  } catch (err: any) {
    console.error("Update category image error:", err);

    if (err?.code === "P2025") {
      return res.status(404).json({
        success: false,
        error: "Category পাওয়া যায়নি।",
      });
    }

    return res.status(500).json({
      success: false,
      error: err?.message || "Category image update করা যায়নি।",
    });
  }
}

// =====================================================
// GET MAIN CATEGORIES WITH PRODUCT COUNT
// =====================================================

export async function getMainCategoriesWithProductCount(
  req: AuthRequest,
  res: Response
) {
  try {
    const categories: MainCategoryRow[] =
      await prisma.category.findMany({
        select: {
          id: true,
          name: true,
          slug: true,
          image: true,
          icon: true,
          parentId: true,
          sortOrder: true,
          _count: {
            select: {
              products: true,
            },
          },
        },
        orderBy: [
          { sortOrder: "asc" },
          { name: "asc" },
        ],
      });

    type CategoryMapItem = {
      id: string;
      name: string;
      slug: string;
      image: string | null;
      icon: string | null;
      parentId: string | null;
      sortOrder: number;
      productCount: number;
      children: string[];
    };

    const categoryMap = new Map<string, CategoryMapItem>();

    for (const category of categories) {
      const isMainCategory = category.parentId === null;

      categoryMap.set(category.id, {
        id: category.id,
        name: category.name,
        slug: category.slug,

        // Category slider-এর জন্য image এবং All Categories মেনুর জন্য icon
        image: category.image || null,
        icon: isMainCategory
          ? category.icon || getDefaultCategoryIcon(category.name)
          : null,

        parentId: category.parentId,
        sortOrder: category.sortOrder,
        productCount: category._count.products,
        children: [],
      });
    }

    // Parent-child relationships
    for (const category of categories) {
      if (category.parentId) {
        const parent = categoryMap.get(category.parentId);

        if (parent) {
          parent.children.push(category.id);
        }
      }
    }

    function sortChildren(parent: CategoryMapItem): void {
      parent.children.sort((idA, idB) => {
        const a = categoryMap.get(idA)!;
        const b = categoryMap.get(idB)!;

        return (
          a.sortOrder - b.sortOrder ||
          a.name.localeCompare(b.name)
        );
      });

      for (const childId of parent.children) {
        const child = categoryMap.get(childId);

        if (child) {
          sortChildren(child);
        }
      }
    }

    const rootCategories = categories
      .filter((category) => category.parentId === null)
      .map((category) => categoryMap.get(category.id)!)
      .sort(
        (a, b) =>
          a.sortOrder - b.sortOrder ||
          a.name.localeCompare(b.name)
      );

    for (const root of rootCategories) {
      sortChildren(root);
    }

    function getTotalProductCount(
      categoryId: string,
      visited: Set<string> = new Set()
    ): number {
      if (visited.has(categoryId)) return 0;

      visited.add(categoryId);

      const category = categoryMap.get(categoryId);

      if (!category) return 0;

      let total = category.productCount;

      for (const childId of category.children) {
        total += getTotalProductCount(childId, visited);
      }

      return total;
    }

    function buildTree(
      categoryId: string,
      visited: Set<string> = new Set()
    ): any {
      if (visited.has(categoryId)) return null;

      const category = categoryMap.get(categoryId);

      if (!category) return null;

      const nextVisited = new Set(visited);
      nextVisited.add(categoryId);

      return {
        id: category.id,
        name: category.name,
        slug: category.slug,
        image: category.image,
        icon: category.icon,
        parentId: category.parentId,
        sortOrder: category.sortOrder,
        productCount: getTotalProductCount(categoryId),

        children: category.children
          .map((childId) => buildTree(childId, nextVisited))
          .filter(Boolean),
      };
    }

    const data = rootCategories.map((category) =>
      buildTree(category.id)
    );

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (err: any) {
    console.error("Get main categories error:", err);

    return res.status(500).json({
      success: false,
      error: err?.message || "Categories fetch করা যায়নি",
    });
  }
}

// =====================================================
// REORDER CATEGORIES
// =====================================================

export async function reorderCategories(
  req: AuthRequest,
  res: Response
) {
  try {
    const { parentId, categoryIds } = req.body as {
      parentId: string | null;
      categoryIds: string[];
    };

    if (
      !Array.isArray(categoryIds) ||
      categoryIds.length === 0 ||
      categoryIds.some(
        (id) => typeof id !== "string" || !id.trim()
      ) ||
      new Set(categoryIds).size !== categoryIds.length
    ) {
      return res.status(400).json({
        success: false,
        error: "Valid categoryIds দিতে হবে।",
      });
    }

    const normalizedParentId = parentId || null;

    const existing = await prisma.category.findMany({
      where: {
        id: { in: categoryIds },
      },
      select: {
        id: true,
        parentId: true,
      },
    });

    if (
      existing.length !== categoryIds.length ||
      existing.some(
        (item) => item.parentId !== normalizedParentId
      )
    ) {
      return res.status(400).json({
        success: false,
        error: "Category list-এ invalid parent বা category আছে।",
      });
    }

    await prisma.$transaction(
      categoryIds.map((id, index) =>
        prisma.category.update({
          where: { id },
          data: { sortOrder: index + 1 },
        })
      )
    );

    return res.status(200).json({
      success: true,
      message: "Category order saved successfully.",
    });
  } catch (err: any) {
    console.error("Reorder categories error:", err);

    return res.status(500).json({
      success: false,
      error: err?.message || "Category order save করা যায়নি।",
    });
  }
}
