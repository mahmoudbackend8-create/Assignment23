import type { Model, ObjectId, Types } from 'mongoose';
import DBRepo from './DB.Repo';
import UserModel, { IHUser, IUser, User } from 'src/Models/UserModel';
import { InjectModel } from '@nestjs/mongoose';

import { Injectable } from '@nestjs/common';


@Injectable()
export class UserRepo extends DBRepo<IHUser> {
  constructor(@InjectModel(User.name) UserModel: Model<IHUser>) {
    super(UserModel);
  }

  async CheckUserExist(Id: Types.ObjectId): Promise<boolean> {
    return (await this.findOne({ filter: { _id: Id } })) != null;
  }
}
