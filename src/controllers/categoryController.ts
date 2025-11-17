import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { ServiceType } from "@prisma/client";
const prisma = new PrismaClient();

export async function createCategory(req: Request, res: Response) {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({
      status: false,
      message: "Category name is required",
      statusCode: 400,
      result: null,
    });
  }

  try {
    const cat = await prisma.category.create({
      data: { name },
    });

    return res.status(201).json({
      status: true,
      message: "Category created successfully",
      statusCode: 201,
      result: cat,
    });
  } catch (err) {
    console.error("Create Category Error:", err);

    return res.status(500).json({
      status: false,
      message: "Failed to create category",
      statusCode: 500,
      result: null,
    });
  }
}

export async function getCategories(_req: Request, res: Response) {
  try {
    const cats = await prisma.category.findMany({
      include: { services: { select: { id: true } } },
      orderBy: { createdAt: "desc" },
    });

    const result = cats.map((c) => ({
      id: c.id,
      name: c.name,
      serviceCount: c.services.length,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }));

    return res.status(200).json({
      status: true,
      message: "Categories fetched successfully",
      statusCode: 200,
      result: result,
    });
  } catch (err) {
    console.error("Get Categories Error:", err);

    return res.status(500).json({
      status: false,
      message: "Failed to fetch categories",
      statusCode: 500,
      result: null,
    });
  }
}

export async function updateCategory(req: Request, res: Response) {
  const categoryId = Number(req.params.categoryId);
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({
      status: false,
      message: "Category name is required",
      statusCode: 400,
      result: null,
    });
  }

  try {
    const existing = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!existing) {
      return res.status(404).json({
        status: false,
        message: "Category not found",
        statusCode: 404,
        result: null,
      });
    }

    const updated = await prisma.category.update({
      where: { id: categoryId },
      data: { name },
    });

    return res.status(200).json({
      status: true,
      message: "Category updated successfully",
      statusCode: 200,
      result: updated,
    });
  } catch (err) {
    console.error("Update Category Error:", err);

    return res.status(500).json({
      status: false,
      message: "Failed to update category",
      statusCode: 500,
      result: null,
    });
  }
}

export async function deleteCategory(req: Request, res: Response) {
  const categoryId = Number(req.params.categoryId);

  try {
    const cat = await prisma.category.findUnique({
      where: { id: categoryId },
      include: { services: true },
    });

    if (!cat) {
      return res.status(404).json({
        status: false,
        message: "Category not found",
        statusCode: 404,
        result: null,
      });
    }

    if (cat.services.length > 0) {
      return res.status(400).json({
        status: false,
        message: "Category has services. Remove all services before deleting.",
        statusCode: 400,
        result: null,
      });
    }

    await prisma.category.delete({ where: { id: categoryId } });

    return res.status(200).json({
      status: true,
      message: "Category deleted successfully",
      statusCode: 200,
      result: null,
    });
  } catch (err) {
    console.error("Delete Category Error:", err);

    return res.status(500).json({
      status: false,
      message: "Failed to delete category",
      statusCode: 500,
      result: null,
    });
  }
}

export async function createService(req: Request, res: Response) {
  const categoryId = Number(req.params.categoryId);
  const { name, type, priceOptions } = req.body;

  if (!name || !type) {
    return res.status(400).json({
      status: false,
      message: "Service name and type are required",
      statusCode: 400,
      result: null,
    });
  }

  if (!["NORMAL", "VIP"].includes(type)) {
    return res.status(400).json({
      status: false,
      message: "Invalid service type",
      statusCode: 400,
      result: null,
    });
  }

  try {
    const cat = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!cat) {
      return res.status(404).json({
        status: false,
        message: "Category not found",
        statusCode: 404,
        result: null,
      });
    }

    const service = await prisma.service.create({
      data: {
        name,
        type: type as ServiceType,
        category: { connect: { id: categoryId } },
      },
    });

    if (Array.isArray(priceOptions) && priceOptions.length > 0) {
      const formattedOptions = priceOptions.map((po: any) => ({
        serviceId: service.id,
        duration: po.duration,
        price: Number(po.price),
        type: po.type,
      }));

      await prisma.priceOption.createMany({
        data: formattedOptions,
      });
    }

    const fullService = await prisma.service.findUnique({
      where: { id: service.id },
      include: { priceOptions: true },
    });

    return res.status(201).json({
      status: true,
      message: "Service created successfully",
      statusCode: 201,
      result: fullService,
    });
  } catch (err) {
    console.error("Create Service Error:", err);

    return res.status(500).json({
      status: false,
      message: "Failed to create service",
      statusCode: 500,
      result: null,
    });
  }
}

export async function getServicesInCategory(req: Request, res: Response) {
  const categoryId = Number(req.params.categoryId);

  try {
    const cat = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!cat) {
      return res.status(404).json({
        status: false,
        message: "Category not found",
        statusCode: 404,
        result: null,
      });
    }

    const services = await prisma.service.findMany({
      where: { categoryId },
      include: { priceOptions: true },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      status: true,
      message: "Services fetched successfully",
      statusCode: 200,
      result: services,
    });
  } catch (err) {
    console.error("Get Services Error:", err);

    return res.status(500).json({
      status: false,
      message: "Failed to fetch services",
      statusCode: 500,
      result: null,
    });
  }
}

export async function updateService(req: Request, res: Response) {
  const categoryId = Number(req.params.categoryId);
  const serviceId = Number(req.params.serviceId);
  const { name, type, priceOptions } = req.body;

  try {
    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    });

    if (!service) {
      return res.status(404).json({
        status: false,
        message: "Service not found",
        statusCode: 404,
        result: null,
      });
    }

    if (service.categoryId !== categoryId) {
      return res.status(400).json({
        status: false,
        message: "Service does not belong to this category",
        statusCode: 400,
        result: null,
      });
    }

    const dataToUpdate: any = {};

    if (name) dataToUpdate.name = name;

    if (type) {
      if (!["NORMAL", "VIP"].includes(type)) {
        return res.status(400).json({
          status: false,
          message: "Invalid service type",
          statusCode: 400,
          result: null,
        });
      }
      dataToUpdate.type = type;
    }

    await prisma.service.update({
      where: { id: serviceId },
      data: dataToUpdate,
    });

    if (Array.isArray(priceOptions)) {
      const existing = await prisma.priceOption.findMany({
        where: { serviceId },
      });

      const incomingIds = priceOptions
        .filter((p: any) => p.id)
        .map((p: any) => Number(p.id));

      // Delete removed ones
      const toDelete = existing
        .filter((e) => !incomingIds.includes(e.id))
        .map((e) => e.id);

      if (toDelete.length > 0) {
        await prisma.priceOption.deleteMany({
          where: { id: { in: toDelete } },
        });
      }

      for (const po of priceOptions) {
        if (po.id) {
          await prisma.priceOption.update({
            where: { id: Number(po.id) },
            data: {
              duration: po.duration,
              price: Number(po.price),
              type: po.type,
            },
          });
        } else {
          await prisma.priceOption.create({
            data: {
              serviceId,
              duration: po.duration,
              price: Number(po.price),
              type: po.type,
            },
          });
        }
      }
    }

    const full = await prisma.service.findUnique({
      where: { id: serviceId },
      include: { priceOptions: true },
    });

    return res.status(200).json({
      status: true,
      message: "Service updated successfully",
      statusCode: 200,
      result: full,
    });
  } catch (err) {
    console.error("Update Service Error:", err);

    return res.status(500).json({
      status: false,
      message: "Failed to update service",
      statusCode: 500,
      result: null,
    });
  }
}

export async function deleteService(req: Request, res: Response) {
  const categoryId = Number(req.params.categoryId);
  const serviceId = Number(req.params.serviceId);

  try {
    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    });

    if (!service) {
      return res.status(404).json({
        status: false,
        message: "Service not found",
        statusCode: 404,
        result: null,
      });
    }

    if (service.categoryId !== categoryId) {
      return res.status(400).json({
        status: false,
        message: "Service does not belong to this category",
        statusCode: 400,
        result: null,
      });
    }

    await prisma.priceOption.deleteMany({
      where: { serviceId },
    });

    await prisma.service.delete({
      where: { id: serviceId },
    });

    return res.status(200).json({
      status: true,
      message: "Service deleted successfully",
      statusCode: 200,
      result: null,
    });
  } catch (err) {
    console.error("Delete Service Error:", err);

    return res.status(500).json({
      status: false,
      message: "Failed to delete service",
      statusCode: 500,
      result: null,
    });
  }
}
