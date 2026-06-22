import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import type { Request } from 'express';

import { IRequestAuth } from '../InterFace/RequestInterFace';
import { Reflector } from '@nestjs/core';

import { UserRole } from '../Enums/User.Enums';
import { IHUser } from 'src/Models/UserModel';

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(private _Reflector: Reflector) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    let req!: IRequestAuth;
    let user!: IHUser;
    const contextType = context.getType();
    let authorization: string | undefined;
    switch (contextType) {
      case 'http':
        req = context.switchToHttp().getRequest();
        authorization = req.headers.authorization;
        user = req.user;
        break;

      default:
        break;
    }
    const roles: UserRole[] = this._Reflector.getAllAndOverride('Roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    return roles.includes(user.Role);
  }
}
