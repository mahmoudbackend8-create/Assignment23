import type { Types } from 'mongoose';
import type { EmailTypeEnum } from '../../Common/Enums/EmailEnums.js';

import { Inject, Injectable } from '@nestjs/common';
import type { RedisClientType } from 'redis';
@Injectable()
export class RedisServices {
  constructor(@Inject('Redis_Client') private _Client: RedisClientType) {}
  async set({
    key,
    value,
    EXtype = 'EX',
    EXvalue = 50,
  }: {
    key: string;
    value: number | string;
    EXtype?: 'EX' | 'PX' | 'EXAT' | 'PXAT';
    EXvalue?: number;
  }) {
    return await this._Client.set(key, value, {
      expiration: { type: EXtype, value: Math.floor(EXvalue) }, // Math.floor(EXvalue) تقريب حتي لا تكون decimal
    });
  }
  async incr(key: string) {
    return await this._Client.incr(key);
  }
  async isKeyExistF(key: string) {
    return await this._Client.exists(key);
  }
  async decr(key: string) {
    return await this._Client.decr(key);
  }

  async update({ key, value }: { key: string; value: number | string }) {
    const existFiled = await this._Client.exists(key);
    if (!existFiled) {
      return 0;
    }
    return await this._Client.set(key, value);
  }

  async remove(keys: string | string[]) {
    return await this._Client.del(keys);
  }
  //   async hSet(fileds) {
  //     return await Client.hSet(fileds);
  //   }
  async ttl(key: string) {
    return await this._Client.ttl(key);
  }
  async setExpire(key: string, second: number) {
    return await this._Client.expire(key, second);
  }
  async removeExpire(key: string) {
    return await this._Client.persist(key);
  }
  async get(key: string) {
    return await this._Client.get(key);
  }
  async mget(key: string[]) {
    return await this._Client.mGet(key);
  }
  BlackListKeys({ userID, TokenID }: { userID: string; TokenID: string }) {
    return `blackListTokens :: ${userID}::${TokenID}`;
  }
  getOTPKey({ Email, emailType }: { Email: string; emailType: EmailTypeEnum }) {
    return `OTP::${Email}::${emailType}`;
  }
  getOTPKeyAtempsNum({
    Email,
    emailType,
  }: {
    Email: string;
    emailType: EmailTypeEnum;
  }) {
    return `OTP::${Email}::${emailType}::NUM`;
  }
  getOTPKeyBlocked({
    Email,
    emailType,
  }: {
    Email: string;
    emailType: EmailTypeEnum;
  }) {
    return `OTP::${Email}::${emailType}::BLOCKED`;
  }

  FCMKey(UserId: Types.ObjectId | string) {
    return `FCM::${UserId}`;
  }
  async AddFCMTokenToSet({
    UserId,
    FcmToken,
  }: {
    UserId: Types.ObjectId | string;
    FcmToken: string;
  }) {
    return await this._Client.sAdd(this.FCMKey(UserId), FcmToken);
  }
  async GetMemberFCMTokens(UserId: Types.ObjectId | string) {
    return await this._Client.sMembers(this.FCMKey(UserId));
  }
  getSocketIoKey(UserId: Types.ObjectId | string) {
    return `socketIoUserIds::${UserId}`;
  }

  async AddSocketIoIdsToSet({
    UserId,
    SocketId,
  }: {
    UserId: Types.ObjectId | string;
    SocketId: string;
  }) {
    return await this._Client.sAdd(this.getSocketIoKey(UserId), SocketId);
  }
  async RemoveSocketIoIdsToSet({
    UserId,
    SocketId,
  }: {
    UserId: Types.ObjectId | string;
    SocketId: string;
  }) {
    return await this._Client.sRem(this.getSocketIoKey(UserId), SocketId);
  }
  async GetMemberSocketIoIds(UserId: Types.ObjectId | string) {
    return await this._Client.sMembers(this.getSocketIoKey(UserId));
  }
}


