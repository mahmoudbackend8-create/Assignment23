import { Request } from "express";
import { JwtPayload } from "jsonwebtoken";
import { IHUser } from "src/Models/UserModel";



export interface IRequestAuth extends Request{
    user:IHUser,
    payLoad:JwtPayload
}