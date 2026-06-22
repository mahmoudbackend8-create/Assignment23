import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { compare, hash } from 'bcrypt';
import CryptoJS from 'crypto-js';
@Injectable()
export class SecurityService {
  constructor(private ConfigService: ConfigService) {}

  async Hashing({
    PlainText,
    SaltRound = Number(this.ConfigService.get<string>('SALT_ROUND') as string),
  }: {
    PlainText: string;
    SaltRound?: number;
  }) {
    return await hash(PlainText, SaltRound);
  }
  async Comparing({
    PlainText,
    HashValue,
  }: {
    PlainText: string;
    HashValue: string;
  }) {
    return await compare(PlainText, HashValue);
  }

  bcrypting({
    Value,
    Key = this.ConfigService.get<string>('ENCRYPTION_KEY'),
  }: {
    Value: string;
    Key?: string;
  }) {
    return CryptoJS.AES.encrypt(Value, Key).toString();
  }
}
