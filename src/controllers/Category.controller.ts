import { Response } from "express";
import type { Prisma } from "@prisma/client";

import { prisma } from "../config/prisma";

import { AuthRequest } from "../middleware/auth-middleware";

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

  excludeCategoryId?: string,

): Promise<void> {

  const existing = await prisma.category.findFirst({

    where: {

      name: {

        equals: name,

        mode: "insensitive",

      },

      parentId,

      ...(excludeCategoryId ? { id: { not: excludeCategoryId } } : {}),

    },

    select: {

      id: true,

    },

  });

  if (existing) {

    throw new DuplicateCategoryNameError(`Category "${name}" already exists.`);

  }

}

function generateSlug(name: string): string {

  const baseSlug = name

    .toLowerCase()

    .replace(/[^a-z0-9]+/g, "-")

    .replace(/(^-|-$)+/g, "");

  const randomSuffix = Math.random().toString(36).substring(2, 7);

  return `${baseSlug || "category"}-${randomSuffix}`;

}

function generateCategorySlug(name: string, parentSlug?: string): string {

  return generateSlug(parentSlug ? `${parentSlug}-${name}` : name);

}

async function getNextSortOrder(

  parentId: string | null,

): Promise<number> {

  const lastCategory = await prisma.category.findFirst({

    where: {

      parentId,

    },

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

async function createCategoryRecursive(

  node: IncomingCategory,

  parentId: string | null,

  parentSlug?: string,

) {

  const cleanName = String(node.name || "").trim();

  if (!cleanName) {

    throw new Error("Category name is required");

  }

  await ensureCategoryNameAvailable(cleanName, parentId);

  const sortOrder = await getNextSortOrder(parentId);

  const created = await prisma.category.create({

    data: {

      name: cleanName,

      slug: generateCategorySlug(cleanName, parentSlug),

      parentId,

      sortOrder,

      image: String(node.image || "").trim() || null,

      icon: parentId === null ? String(node.icon || "").trim() || null : null,

    },

  });

  if (Array.isArray(node.children)) {

    for (const child of node.children) {

      await createCategoryRecursive(child, created.id, created.slug);

    }

  }

  return created;

}

export async function bulkCreateCategories(

  req: AuthRequest,

  res: Response,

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

    for (const root of categories) {

      await createCategoryRecursive(root, null);

    }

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

      error: err instanceof DuplicateCategoryNameError

        ? err.message

        : duplicateError

          ? "Category already exists."

          : err?.message || "সেভ করা যায়নি",

    });

  }

}

export async function deleteCategory(

  req: AuthRequest,

  res: Response,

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

export async function getCategories(

  req: AuthRequest,

  res: Response,

) {

  try {

    const categories: AdminCategoryRow[] = await prisma.category.findMany({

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

    // Root category আগে; এরপর parent group এবং manual order

   categories.sort((a: (typeof categories)[number], b: (typeof categories)[number]) => {

      if (a.parentId === null && b.parentId !== null) return -1;

      if (a.parentId !== null && b.parentId === null) return 1;

      if (a.parentId !== b.parentId) {

        return String(a.parentId ?? "").localeCompare(

          String(b.parentId ?? ""),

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

export async function createCategory(

  req: AuthRequest,

  res: Response,

) {

  try {

    const { name, parentId, image, icon } = req.body;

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

        select: { id: true, slug: true },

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

    const category = await prisma.category.create({

      data: {

        name: cleanName,

        slug: generateCategorySlug(cleanName, cleanParentSlug),

        parentId: cleanParentId,

        sortOrder,

        image: String(image || "").trim() || null,

        icon: cleanParentId === null ? String(icon || "").trim() || null : null,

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

      error: err instanceof DuplicateCategoryNameError

        ? err.message

        : duplicateError

          ? "Category already exists."

          : err?.message || "Category create করা যায়নি",

    });

  }

}

export async function updateCategory(
  req: AuthRequest,
  res: Response,
) {
  try {
    const id = String(req.params.id || "").trim();
    const hasName = typeof req.body?.name === "string";
    const hasIcon = Object.prototype.hasOwnProperty.call(req.body ?? {}, "icon");

    if (!id || (!hasName && !hasIcon)) {
      return res.status(400).json({
        success: false,
        error: "Category id, name or icon is required.",
      });
    }

    const existingCategory = await prisma.category.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        slug: true,
        parentId: true,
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
        existingCategory.id,
      );
    }

    const cleanIcon =
      req.body.icon === null || req.body.icon === ""
        ? null
        : typeof req.body.icon === "string"
          ? req.body.icon.trim() || null
          : undefined;

    if (hasIcon && cleanIcon === undefined) {
      return res.status(400).json({
        success: false,
        error: "Invalid category icon.",
      });
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(hasName ? { name: cleanName } : {}),
        ...(nameChanged
          ? {
              slug: generateCategorySlug(
                cleanName,
                existingCategory.parent?.slug,
              ),
            }
          : {}),
        ...(hasIcon && existingCategory.parentId === null
          ? { icon: cleanIcon ?? null }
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
        error: "Category পাওয়া যায়নি",
      });
    }

    return res.status(duplicateError ? 409 : 500).json({
      success: false,
      error: err instanceof DuplicateCategoryNameError
        ? err.message
        : duplicateError
          ? "Category already exists."
          : err?.message || "Category update করা যায়নি",
    });
  }
}

export async function updateCategoryImage(

  req: AuthRequest,

  res: Response,

) {

  try {

    const id = String(req.params.id || "").trim();

    const image =

      typeof req.body?.image === "string" ? req.body.image.trim() : "";

    if (!id || !image) {

      return res.status(400).json({

        success: false,

        error: "Category id and image are required.",

      });

    }

    const category = await prisma.category.update({

      where: { id },

      data: { image },

      select: {

        id: true,

        name: true,

        image: true,

      },

    });

    return res.status(200).json({

      success: true,

      message: "Category image updated successfully.",

      data: category,

    });

  } catch (err: any) {

    console.error("Update category image error:", err);

    if (err?.code === "P2025") {

      return res.status(404).json({

        success: false,

        error: "Category পাওয়া যায়নি",

      });

    }

    return res.status(500).json({

      success: false,

      error: err?.message || "Category image update করা যায়নি",

    });

  }

}

export async function getMainCategoriesWithProductCount(

  req: AuthRequest,

  res: Response,

) {

  try {

    const categories: MainCategoryRow[] = await prisma.category.findMany({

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

      categoryMap.set(category.id, {

        id: category.id,

        name: category.name,

        slug: category.slug,

        image: category.image,

        icon: category.icon,

        parentId: category.parentId,

        sortOrder: category.sortOrder,

        productCount: category._count.products,

        children: [],

      });

    }

    // Build parent-child relationships

    for (const category of categories) {

      if (category.parentId) {

        const parent = categoryMap.get(category.parentId);

        if (parent) {

          parent.children.push(category.id);

        }

      }

    }

    // Sort children within each parent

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

          a.name.localeCompare(b.name),

      );

    for (const root of rootCategories) {

      sortChildren(root);

    }

    // Count products in this category and its descendants

    function getTotalProductCount(

      categoryId: string,

      visited: Set<string> = new Set(),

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

    // Build nested category tree

    function buildTree(

      categoryId: string,

      visited: Set<string> = new Set(),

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

      buildTree(category.id),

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

export async function reorderCategories(

  req: AuthRequest,

  res: Response,

) {

  try {

    const { parentId, categoryIds } = req.body as {

      parentId: string | null;

      categoryIds: string[];

    };

    if (

      !Array.isArray(categoryIds) ||

      categoryIds.length === 0 ||

      categoryIds.some((id) => typeof id !== "string" || !id.trim()) ||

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

        (item) => item.parentId !== normalizedParentId,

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

        }),

      ),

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
