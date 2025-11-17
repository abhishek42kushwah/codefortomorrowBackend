import { Request, Response } from "express";
export declare function createCategory(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare function getCategories(_req: Request, res: Response): Promise<void>;
export declare function updateCategory(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare function deleteCategory(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare function createService(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare function getServicesInCategory(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare function updateService(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare function deleteService(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=categoryController.d.ts.map