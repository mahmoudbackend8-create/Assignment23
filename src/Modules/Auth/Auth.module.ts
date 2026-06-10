import { Module } from "@nestjs/common";
import { AuthController } from "./Auth.Controller";
import { AuthService } from "./Auth.Service";





@Module({
    controllers:[AuthController],
    providers:[AuthService],
})
export class AuthModules{

}