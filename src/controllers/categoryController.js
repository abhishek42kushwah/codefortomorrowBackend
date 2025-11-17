"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCategory = createCategory;
exports.getCategories = getCategories;
exports.updateCategory = updateCategory;
exports.deleteCategory = deleteCategory;
exports.createService = createService;
exports.getServicesInCategory = getServicesInCategory;
exports.updateService = updateService;
exports.deleteService = deleteService;
const express_1 = require("express");
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function createCategory(req, res) {
    const { name } = req.body;
    if (!name)
        return res.status(400).json({ error: "Category name required" });
    try {
        const cat = await prisma.category.create({ data: { name } });
        res.status(201).json(cat);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Could not create category" });
    }
}
async function getCategories(_req, res) {
    try {
        const cats = await prisma.category.findMany({
            include: { services: { select: { id: true } } },
            orderBy: { createdAt: "desc" },
        });
        const out = cats.map((c) => ({ id: c.id, name: c.name, serviceCount: c.services.length, createdAt: c.createdAt, updatedAt: c.updatedAt }));
        res.json(out);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Could not fetch categories" });
    }
}
async function updateCategory(req, res) {
    const categoryId = Number(req.params.categoryId);
    const { name } = req.body;
    if (!name)
        return res.status(400).json({ error: "Category name required" });
    try {
        const existing = await prisma.category.findUnique({ where: { id: categoryId } });
        if (!existing)
            return res.status(404).json({ error: "Category not found" });
        const updated = await prisma.category.update({
            where: { id: categoryId },
            data: { name },
        });
        res.json(updated);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Could not update category" });
    }
}
async function deleteCategory(req, res) {
    const categoryId = Number(req.params.categoryId);
    try {
        const cat = await prisma.category.findUnique({ where: { id: categoryId }, include: { services: true } });
        if (!cat)
            return res.status(404).json({ error: "Category not found" });
        if (cat.services.length > 0) {
            return res.status(400).json({ error: "Category not empty. Remove all services before deleting." });
        }
        await prisma.category.delete({ where: { id: categoryId } });
        res.json({ success: true });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Could not delete category" });
    }
}
async function createService(req, res) {
    const categoryId = Number(req.params.categoryId);
    const { name, type, priceOptions } = req.body;
    if (!name || !type)
        return res.status(400).json({ error: "Service name and type required" });
    if (!["NORMAL", "VIP"].includes(type))
        return res.status(400).json({ error: "Invalid service type" });
    try {
        const cat = await prisma.category.findUnique({ where: { id: categoryId } });
        if (!cat)
            return res.status(404).json({ error: "Category not found" });
        const service = await prisma.service.create({
            data: {
                name,
                type: type,
                category: { connect: { id: categoryId } },
            },
        });
        if (Array.isArray(priceOptions) && priceOptions.length > 0) {
            const createMany = priceOptions.map((po) => ({
                serviceId: service.id,
                duration: po.duration,
                price: Number(po.price),
                type: po.type,
            }));
            await prisma.priceOption.createMany({ data: createMany });
        }
        const full = await prisma.service.findUnique({ where: { id: service.id }, include: { priceOptions: true } });
        res.status(201).json(full);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Could not create service" });
    }
}
async function getServicesInCategory(req, res) {
    const categoryId = Number(req.params.categoryId);
    try {
        const cat = await prisma.category.findUnique({ where: { id: categoryId } });
        if (!cat)
            return res.status(404).json({ error: "Category not found" });
        const services = await prisma.service.findMany({
            where: { categoryId },
            include: { priceOptions: true },
            orderBy: { createdAt: "desc" },
        });
        res.json(services);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Could not fetch services" });
    }
}
async function updateService(req, res) {
    const categoryId = Number(req.params.categoryId);
    const serviceId = Number(req.params.serviceId);
    const { name, type, priceOptions } = req.body;
    try {
        const service = await prisma.service.findUnique({ where: { id: serviceId } });
        if (!service)
            return res.status(404).json({ error: "Service not found" });
        if (service.categoryId !== categoryId)
            return res.status(400).json({ error: "Service does not belong to this category" });
        const dataToUpdate = {};
        if (name)
            dataToUpdate.name = name;
        if (type) {
            if (!["NORMAL", "VIP"].includes(type))
                return res.status(400).json({ error: "Invalid service type" });
            dataToUpdate.type = type;
        }
        const updatedService = await prisma.service.update({
            where: { id: serviceId },
            data: dataToUpdate,
        });
        if (Array.isArray(priceOptions)) {
            const existing = await prisma.priceOption.findMany({ where: { serviceId } });
            const incomingIds = priceOptions.filter((p) => p.id).map((p) => Number(p.id));
            const toDelete = existing.filter((e) => !incomingIds.includes(e.id)).map((d) => d.id);
            if (toDelete.length > 0) {
                await prisma.priceOption.deleteMany({ where: { id: { in: toDelete } } });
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
                }
                else {
                    await prisma.priceOption.create({
                        data: {
                            service: { connect: { id: serviceId } },
                            duration: po.duration,
                            price: Number(po.price),
                            type: po.type,
                        },
                    });
                }
            }
        }
        const full = await prisma.service.findUnique({ where: { id: serviceId }, include: { priceOptions: true } });
        res.json(full);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Could not update service" });
    }
}
async function deleteService(req, res) {
    const categoryId = Number(req.params.categoryId);
    const serviceId = Number(req.params.serviceId);
    try {
        const service = await prisma.service.findUnique({ where: { id: serviceId } });
        if (!service)
            return res.status(404).json({ error: "Service not found" });
        if (service.categoryId !== categoryId)
            return res.status(400).json({ error: "Service does not belong to this category" });
        await prisma.priceOption.deleteMany({ where: { serviceId } });
        await prisma.service.delete({ where: { id: serviceId } });
        res.json({ success: true });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Could not delete service" });
    }
}
//# sourceMappingURL=categoryController.js.map