import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { Model } from 'mongoose';
import { RedisServices } from 'src/Common/Services/RedisService';
import { EmailService } from 'src/Common/Services/EmailService';
import { TokenService } from 'src/Common/Services/TokenService';

import { UserRepo } from 'src/Repo/User.Dbrepo';
import { SecurityService } from 'src/Common/Services/ScurityService/SecurityService';
import { LoginDto, SignUpDto } from './DTO/AuthDto';
import { EmailTypeEnum } from 'src/Common/Enums/EmailEnums';
import { UserProvider } from 'src/Common/Enums/User.Enums';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';
import { IHUser } from 'src/Models/UserModel';

export class AuthService {
  constructor(
    private _RedisService: RedisServices,
    private _EmailService: EmailService,
    private _TokenService: TokenService,
    private _UserRepo: UserRepo,
    private _securityService: SecurityService,
    private _configService: ConfigService,
  ) {}
  public async SignUp(bodyData: SignUpDto) {
    const { Email } = bodyData;
    const EmailExist = await this._UserRepo.findOne({
      filter: { Email },
    });
    if (EmailExist) {
      throw new ConflictException('Email Already Exist');
    }
    bodyData.Password = await this._securityService.Hashing({
      PlainText: bodyData.Password,
    });
    if (bodyData.Phone) {
      const PhoneEncrypted = await this._securityService.bcrypting({
        Value: bodyData.Phone,
      });
      bodyData.Phone = PhoneEncrypted;
    }
    const [User] = await this._UserRepo.Create({ data: [bodyData] });
    await this._EmailService.SendEmailOTP({
      Email,
      emailType: EmailTypeEnum.ConfirmEmail,
      subject: 'LogIn OTP',
    });

    // throw new CustomError("invalid", 404, { cause: { ADD: "ok" } });cahnged because Custom Err we put Cause direct instead of Options
    // throw new CustomError("invalid", 404, { add: "ok" });
    // throw new BadRequestExeption("invalid", { Add: "NO GOOD" });
    return User;
  }

  public async Login(bodyData: LoginDto) {
    const { Email, Password } = bodyData;

    const user = await this._UserRepo.findOne({ filter: { Email } });
    if (!user) {
      throw new NotFoundException('Invalid User');
    }
    if (!user.ConfirmEmail) {
      throw new BadRequestException('Confirm Your Email First');
    }
    const PassComparing = await this._securityService.Comparing({
      PlainText: Password,
      HashValue: user.Password,
    });
    if (!PassComparing) {
      throw new BadRequestException('Invalid Password');
    }
    if (bodyData.FCM) {
      await this._RedisService.AddFCMTokenToSet({
        UserId: user._id,
        FcmToken: bodyData.FCM,
      });
      const FCMTokens = await this._RedisService.GetMemberFCMTokens(user._id);
      // await this._NotificationService.SendNotifications({
      //   tokens: FCMTokens,
      //   data: { body: 'New LoggIn', title: `Logged IN At ${new Date()}` },
      // });
    }
    return this._TokenService.GetAccesAndRefreshToken(user);
  }
  public async ConfirmEmail(DataBody: any) {
    const { OTP, Email } = DataBody;
    const user = await this._UserRepo.findOne({
      filter: { Email, ConfirmEmail: false },
    });

    if (!user) {
      throw new BadRequestException('Invalid User or Email Already Confirmed');
    }

    const OTPStored = await this._RedisService.get(
      this._RedisService.getOTPKey({
        Email,
        emailType: EmailTypeEnum.ConfirmEmail,
      }),
    );
    if (!OTPStored) {
      throw new BadRequestException('OTP EXPIRED');
    }

    const ComparedOTP = await this._securityService.Comparing({
      PlainText: OTP.toString(),
      HashValue: OTPStored,
    });
    console.log({ ComparedOTP });

    if (!ComparedOTP) {
      throw new BadRequestException('INVALID OTP');
    }

    user.ConfirmEmail = true;
    user.save();
  }
  public async resendOTPConfirmEmail(Email: string) {
    await this._EmailService.SendEmailOTP({
      Email,
      emailType: EmailTypeEnum.ConfirmEmail,
      subject: 'Another Confirm Your Email',
    });
  }
  public async sendOTPForgerpassword(Email: string) {
    const user = await this._UserRepo.findOne({ filter: { Email } });
    if (!user) {
      return; ////////////////////security
    }
    if (!user.ConfirmEmail) {
      throw new BadRequestException('you need to confirm your email first');
    }
    await this._EmailService.SendEmailOTP({
      Email,
      emailType: EmailTypeEnum.ForgetPssword,
      subject: 'Reset your password',
    });
  }
  public async verifyOTPForgetPassward(bodyData: any) {
    const { Email, OTP } = bodyData;
    const OTPExist = await this._RedisService.get(
      this._RedisService.getOTPKey({
        Email,
        emailType: EmailTypeEnum.ForgetPssword,
      }),
    );

    if (!OTPExist) {
      throw new BadRequestException('OTP EXPIRED');
    }
    const CompareOTP = await this._securityService.Comparing({
      PlainText: OTP,
      HashValue: OTPExist,
    });
    if (!CompareOTP) {
      throw new BadRequestException('OTP INVALID');
    }
  }
  public async updateForgetPassword(bodyData: any) {
    const { Email, OTP, Password } = bodyData;
    await this.verifyOTPForgetPassward({ Email, OTP });
    await this._UserRepo.UpdateOne({
      filter: { Email },
      update: {
        Password: await this._securityService.Hashing({ PlainText: Password }),
      },
    });

    return;
  }
  public async resendOTPForgetPassword(Email: string) {
    await this._EmailService.SendEmailOTP({
      Email,
      emailType: EmailTypeEnum.ForgetPssword,
      subject: 'Another ForgetPassward OTP',
    });
  }

  async VarifyGoogleIdToken(idToken: string) {
    const client = new OAuth2Client();
    if (!this._configService) {
      throw new Error('GOOGLE_CLIENT_ID is missing');
    }
    const ticket = await client.verifyIdToken({
      idToken,
      audience: this._configService.get<string>('GOOGLE_CLIENT_ID'),
    });
    const payload = ticket.getPayload();
    return payload;
  }

  async logInWithGoogle(
    idToken: string,
  ): Promise<{ AccessToken: string; RefreshToken: string }> {
    const payLoad = await this.VarifyGoogleIdToken(idToken);

    if (!payLoad) {
      throw new BadRequestException('Invalid token');
    }
    if (!payLoad.email_verified) {
      throw new BadRequestException('email Must Be varified');
    }

    const user = await this._UserRepo.findOne({
      filter: {
        email: payLoad.email as string,
        Providor: UserProvider.Google,
      },
    });
    // if (!user) {
    //   return this.signUpWithGmail(idToken);
    // }

    return this._TokenService.GetAccesAndRefreshToken(user as IHUser);
  }

  async signUpWithGmail(idToken: string): Promise<{
    status: number;
    result: {
      AccessToken: string;
      RefreshToken: string;
    };
  }> {
    const payLoadGoogleToken = await this.VarifyGoogleIdToken(idToken);
    if (!payLoadGoogleToken) {
      throw new BadRequestException('invalid payLoadGoogleToken');
    }
    if (!payLoadGoogleToken.email_verified) {
      throw new BadRequestException('email must be varified');
    }
    const user = await this._UserRepo.findOne({
      filter: { email: payLoadGoogleToken.email as string },
    });

    if (user) {
      if (user.Provider == UserProvider.System) {
        throw new BadRequestException(
          'email already exist - Login with your email and passward',
        );
      }
      return { status: 200, result: await this.logInWithGoogle(idToken) };
    }

    const [AddUser] = await this._UserRepo.Create({
      data: [
        {
          Email: payLoadGoogleToken.email,
          UserName: payLoadGoogleToken.name,
          ProfilePic: payLoadGoogleToken.picture,
          ConfirmEmail: true,
          Provider: UserProvider.Google, // this will let you not have to enter password - USERMODEL FUNCTION
        },
      ],
    });

    return {
      result: this._TokenService.GetAccesAndRefreshToken(AddUser!),
      status: 201,
    };
  }
}
