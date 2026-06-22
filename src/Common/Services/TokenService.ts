import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { RedisServices } from './RedisService';
import { UserRepo } from 'src/Repo/User.Dbrepo';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions, JwtVerifyOptions } from '@nestjs/jwt';
import { tokenTypeEnum } from '../Enums/TokenEnums';
import { randomUUID } from 'crypto';
import { UserRole } from '../Enums/User.Enums';

import { JwtPayload } from 'jsonwebtoken';
import { IHUser } from 'src/Models/UserModel';

@Injectable()
export class TokenService {
  private USER_TOKEN_SIGNITURE: string;
  private REFRESH_USER_TOKEN_SIGNITURE: string;
  private ADMIN_TOKEN_SIGNITURE: string;
  private REFRESH_ADMIN_TOKEN_SIGNITURE: string;
  constructor(
    private _RedisServices: RedisServices,
    private _UserRepo: UserRepo,
    private _ConfigService: ConfigService,
    private _JwtService: JwtService,
  ) {
    ((this.USER_TOKEN_SIGNITURE = _ConfigService.get(
      'USER_TOKEN_SIGNITURE',
    ) as string),
      (this.REFRESH_USER_TOKEN_SIGNITURE = _ConfigService.get(
        'REFRESH_USER_TOKEN_SIGNITURE',
      ) as string),
      (this.ADMIN_TOKEN_SIGNITURE = _ConfigService.get(
        'USER_TOKEN_SADMIN_TOKEN_SIGNITUREIGNITURE',
      ) as string),
      (this.REFRESH_ADMIN_TOKEN_SIGNITURE = _ConfigService.get(
        'REFRESH_ADMIN_TOKEN_SIGNITURE',
      ) as string));
  }
  GetSigniture(role: UserRole = UserRole.User) {
    let AccessSigniture = '';
    let RefreshSigniture = '';
    switch (role) {
      case UserRole.User:
        AccessSigniture = this.USER_TOKEN_SIGNITURE;
        RefreshSigniture = this.REFRESH_USER_TOKEN_SIGNITURE;
        break;
      case UserRole.Admin:
        AccessSigniture = this.ADMIN_TOKEN_SIGNITURE;
        RefreshSigniture = this.REFRESH_ADMIN_TOKEN_SIGNITURE;
        break;
    }
    return { AccessSigniture, RefreshSigniture };
  }

  GenerateToken({
    payload = {},
    Signiture,
    options = {},
  }: {
    payload?: object;
    Signiture: string;
    options?: JwtSignOptions;
  }) {
    return this._JwtService.sign(payload, { secret: Signiture, ...options });
  }

  VerifyToken({
    token,
    Signiture,
    options = {},
  }: {
    token: string;
    Signiture: string;
    options?: JwtVerifyOptions;
  }) {
    return this._JwtService.verify(token, { secret: Signiture, ...options });
  }

  DecodedToken(token: string) {
    return this._JwtService.decode(token);
  }

  GetAccesAndRefreshToken(user: IHUser) {
    const { AccessSigniture, RefreshSigniture } = this.GetSigniture(user.Role);
    const AccessToken = this.GenerateToken({
      Signiture: AccessSigniture,
      options: {
        expiresIn: 60 * 15,
        audience: [String(user.Role), String(tokenTypeEnum.AccessToken)],
        subject: user._id.toString(),
        jwtid: randomUUID(),
      },
    });
    const RefreshToken = this.GenerateToken({
      Signiture: AccessSigniture,
      options: {
        expiresIn: '1y',
        audience: [String(user.Role), String(tokenTypeEnum.RefreshToken)],
        subject: user._id.toString(),
        jwtid: randomUUID(),
      },
    });
    return { AccessToken, RefreshToken };
  }

  async CheckToken(token: string, tokenTypeParam = tokenTypeEnum.AccessToken) {
    const deCoded = this.DecodedToken(token) as JwtPayload;
    // const deCoded = jwt.decode(authorization); //extreact from token

    if (!deCoded || !deCoded.aud) {
      throw new UnauthorizedException('Invalid token payload');
    }
    const [userRole, TokenType] = deCoded.aud;

    if (Number(TokenType) != tokenTypeParam) {
      throw new BadRequestException('invaild token type');
    }
    const { AccessSigniture, RefreshSigniture } = this.GetSigniture(
      Number(userRole) as UserRole,
    );
    // let signiture = "";
    // switch (userRole) {
    //   case User_Roll.User:
    //     signiture = USER_TOKEN_SIGNITURE;
    //     break;
    //   case User_Roll.Admin:
    //     signiture = ADMIN_TOKEN_SIGNITURE;
    //     break;
    // }
    // const varifyToken = jwt.verify(authorization, signiture);
    const varifyToken = this.VerifyToken({
      token: token,
      Signiture:
        tokenTypeParam == tokenTypeEnum.AccessToken
          ? AccessSigniture
          : RefreshSigniture,
    }) as JwtPayload;

    // const findToken = await dbRepo.findOne({
    //   model: TokenModel,
    //   filters: { jwti: varifyToken.jti },
    // });

    if (
      varifyToken.jti &&
      (await this._RedisServices.isKeyExistF(
        this._RedisServices.BlackListKeys({
          userID: varifyToken.sub as string,
          TokenID: varifyToken.jti,
        }),
      ))
    ) {
      throw new UnauthorizedException('you Need to LOgIn aGain ');
    }
    //   const findToken = await RedisServices.get(
    //     RedisServices.BlackListKeys({
    //       userID: varifyToken.sub,
    //       TokenID: varifyToken.jti,
    //     }),
    //   );

    const user = await this._UserRepo.findById({
      id: varifyToken.sub as string,
    });

    if (!user) {
      throw new UnauthorizedException('user not found , signUp ');
    }

    if (new Date(varifyToken.iat! * 1000) < user.ChangeCreditTime) {
      throw new UnauthorizedException('you Need to LOgIn aGain ');
    }
    return { user, varifyToken };
  }
}
