import { createTransport } from 'nodemailer';

import type {
  Attachment,
  AttachmentLike,
} from 'nodemailer/lib/mailer/index.js';
import { ConfigService } from '@nestjs/config';
import { BadRequestException, Injectable } from '@nestjs/common';
import { EmailTypeEnum } from '../Enums/EmailEnums';
import { RedisServices } from './RedisService';
import { generateOTP } from './OTP.service';
import { SecurityService } from './ScurityService/SecurityService';
@Injectable()
export class EmailService {
  private MAIL_USER: string;
  private MAIL_PASS: string;
  constructor(
    private _ConfigService: ConfigService,
    private _RedisServices: RedisServices,
    private _SecurityService: SecurityService,
  ) {
    this.MAIL_USER = _ConfigService.get<string>('MAIL_USER') as string;
    this.MAIL_PASS = _ConfigService.get<string>('MAIL_PASS') as string;
  }
  async sendMail({
    to,
    subject,
    text,
    html,
    attachments,
  }: {
    to: string | string[];
    subject: string;
    text?: string;
    html?: string;
    attachments?: Attachment[];
  }) {
    const transporter = createTransport({
      service: 'gmail',
      auth: {
        user: this.MAIL_USER,
        pass: this.MAIL_PASS,
      },
      tls: { rejectUnauthorized: false }, //because of we don.t buy security certificate
    });
    const info = await transporter.sendMail({
      from: `Maddison Foo Koch <${this.MAIL_USER}>`,
      to,
      subject,
      text,
      html,
      attachments,
    });

    console.log('Message sent:', info.messageId);
  }
  async SendEmailOTP({
    Email,
    emailType,
    subject,
  }: {
    Email: string;
    emailType: EmailTypeEnum;
    subject: string;
  }) {
    const previousOTPTTL = await this._RedisServices.ttl(
      this._RedisServices.getOTPKey({ Email, emailType }),
    );
    if (previousOTPTTL > 0) {
      throw new BadRequestException(
        `you have valid otp - wait ${previousOTPTTL} second `,
      );
    }

    const ReqBlocked = await this._RedisServices.ttl(
      this._RedisServices.getOTPKeyBlocked({
        Email,
        emailType,
      }),
    );
    if (ReqBlocked > 0) {
      throw new BadRequestException(
        `you cant send OTP Remain Time ${ReqBlocked}M`,
      );
    }
    const reqNum = await this._RedisServices.get(
      this._RedisServices.getOTPKeyAtempsNum({
        Email,
        emailType,
      }),
    );
    if (Number(reqNum) == 5) {
      await this._RedisServices.set({
        key: this._RedisServices.getOTPKeyBlocked({
          Email,
          emailType,
        }),
        value: 1,
        EXvalue: 5 * 60,
      });
      throw new BadRequestException(
        `you can.t request more than 4 OTP in 20 Minutes `,
      );
    }
    const OTP = generateOTP();
    await this.sendMail({
      to: Email,
      subject,
      html: `<h1>${OTP}</h1>`,
    });
    await this._RedisServices.set({
      key: this._RedisServices.getOTPKey({
        Email,
        emailType,
      }),
      value: await this._SecurityService.Hashing({ PlainText: OTP.toString() }),
      EXvalue: 120,
    });

    await this._RedisServices.incr(
      this._RedisServices.getOTPKeyAtempsNum({
        Email,
        emailType,
      }),
    );
  }
}
