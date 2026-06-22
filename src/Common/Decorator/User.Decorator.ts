import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { IRequestAuth } from '../InterFace/RequestInterFace';
import { IHUser } from 'src/Models/UserModel';


export const User = createParamDecorator(
  (data: unknown, context: ExecutionContext) => {
    let req!: IRequestAuth;
    let user!: IHUser;
    const contextType = context.getType();

    switch (contextType) {
      case 'http':
        req = context.switchToHttp().getRequest();

        break;

      default:
        break;
    }
    return req.user;
  },
);
