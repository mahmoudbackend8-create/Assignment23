import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { tokenTypeEnum } from '../Enums/TokenEnums';
import { UserRole } from '../Enums/User.Enums';
import { AuthGuard } from '../Guard/AuthenticationGuard';
import { AuthorizationGuard } from '../Guard/AuthorizationGuard';

export function AuthDeco({
  TokenType = tokenTypeEnum.AccessToken,
  userRole = [UserRole.User, UserRole.Admin],
}: {
  TokenType?: tokenTypeEnum;
  userRole?: UserRole[];
}) {
  return applyDecorators(
    SetMetadata('TokenType', TokenType), //we can delete it instead of ?? tokenTypeEnum.AccessToken; in authentication
    SetMetadata('Roles', userRole),
    UseGuards(AuthGuard, AuthorizationGuard),
  );
}
