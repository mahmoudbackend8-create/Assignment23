import { Optional } from '@nestjs/common';
import { Transform } from 'class-transformer';
import {
  Allow,
  IsBoolean,
  Matches,
  IsEmail,
  IsEnum,
  IsOptional,
  IsPhoneNumber,
  IsString,
  IsStrongPassword,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { IsMatch } from 'src/Common/Validation/MatchValidation';

export class LoginDto {
  @IsStrongPassword()
  Password!: string;
  @IsEmail({})
  Email!: string;
  @IsOptional()
  @IsString()
  FCM!: string;
}

export class SignUpDto extends LoginDto {
  @MaxLength(100)
  @MinLength(3)
  @IsString()
  UserName!: string;
  @IsStrongPassword()
  @Transform((obj) => {
    const { value } = obj;
    if (value == 'true' || value == 1) {
      return true;
    }
    if (value == 'false' || value == 0) {
      return false;
    }
  })
  @IsBoolean()
  flag!: boolean;
  @IsPhoneNumber()
  Phone!: string;
  // @Validate(ValidateTwoFeilds)
  @ValidateIf((obj) => {
    //if no pass - no validation run on pass
    // console.log({ obj });

    return obj.Password;
  })
  @IsMatch(['Password'])
  ConfirmPassword!: string;
  @IsOptional()
  @IsEnum(['Male', 'Female'], { message: 'MakeGenderRight' })
  gender!: string;
  @IsMatch(['Email'], { message: 'doesn.t Match' }) // this message clear Default in MatchVlidation
  ConfirmEmail!: string;
}
export class SignUpQueryDto {
  @MaxLength(100)
  @MinLength(3)
  @IsString()
  test!: string;
}
export class ResendConfirmEmail {
  @IsEmail({})
  Email!: string;
}
export class signUpWithGmailDTO {
 @IsString()
  idToken!: string;
}
export class ConfirmEmail {
  @Matches(/\d{6}/) 
  OTP!: string;
}
