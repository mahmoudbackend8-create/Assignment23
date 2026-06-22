import z from 'zod';

export const CommonValidationFeilds = {
  //   id: z.string().refine((value) => {
  //     return Types.ObjectId.isValid(value);
  //   }, "Invalid ObjectId"),
  UserName: z.string().min(3, { error: 'TooSmall' }).max(100),
  Email: z.email(),
  Password: z.string().regex(/^[A-Z]{1}[a-z]{1,24}\s[A-Z]{1}[a-z]{1,24}/),
  ConfirmPassword: z.string(),
  Age: z.number().positive(),
  //   Gender: z.enum(UserGender),
  Phone: z.string(),
  OTP: z.string().regex(new RegExp(/\d{6}/)),
};

export const LoginSchema = {
  body: z.strictObject({
    Email: CommonValidationFeilds.Email,
    Password: CommonValidationFeilds.Password,
    FCM: z.string().optional(),
  }),
};
export const SignUpSchema = {
  body: LoginSchema.body
    .extend({
      UserName: CommonValidationFeilds.UserName,
      ConfirmPassword: CommonValidationFeilds.ConfirmPassword,
      Age: CommonValidationFeilds.Age.optional(),
      //   Gender: CommonValidationFeilds.Gender.optional(),
      Phone: CommonValidationFeilds.Phone.optional(),
    })
    .refine(
      (data) => {
        return data.ConfirmPassword === data.Password;
      },
      {
        error: 'Confirm password doesn.t match',
      },
    ),
};
