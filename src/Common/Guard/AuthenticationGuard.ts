import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import type { Request } from 'express';
import { Observable } from 'rxjs';
import { TokenService } from '../Services/TokenService';
import { IRequestAuth } from '../InterFace/RequestInterFace';
import { Reflector } from '@nestjs/core';
import { tokenTypeEnum } from '../Enums/TokenEnums';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private _tokenService: TokenService,
    private _Reflector: Reflector,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    let req!: IRequestAuth;
    const contextType = context.getType();
    let authorization: string | undefined;
    switch (contextType) {
      case 'http':
        req = context.switchToHttp().getRequest();
        authorization = req.headers.authorization;
        break;

      default:
        break;
    }

    if (!authorization) {
      throw new UnauthorizedException('you need to login First');
    }
    const [BearerKey, token] = authorization.split(' ');
    if (BearerKey != 'Bearer') {
      throw new BadRequestException('Invalid BearerKey');
    }
    if (!token) {
      throw new UnauthorizedException('you need to login First');
    }
    const TokenType =
      this._Reflector.getAllAndOverride('TokenType', [
        context.getHandler(),
        context.getClass(),
      ]) ?? tokenTypeEnum.AccessToken;
    const { user, varifyToken } = await this._tokenService.CheckToken(
      token,
      //   tokenTypeParam,
    );
    req.user = user;
    req.payLoad = varifyToken;
    return true;
  }
}
