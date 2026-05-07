import {Request, Response, NextFunction} from "express"

export function tenantMiddleware(req:Request, res:Response, next:NextFunction){
    
    const tenantId = req.header("x-tenant-id");

    if(!tenantId){
        return res.status(400).json({
            error:"x-tenant-id header is required"
        })
    }

    req.tenantId = tenantId;
    next();
}