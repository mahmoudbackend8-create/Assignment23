import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  UserGender,
  UserProvider,
  UserRole,
} from 'src/Common/Enums/User.Enums';
import { SecuiryModule } from '../Common/Services/ScurityService/SecurityModule';
import { SecurityService } from '../Common/Services/ScurityService/SecurityService';
import { Product } from './ProductModel';

export interface IUser {
  UserName: string;
  Password: string;
  Email: string;
  Gender: UserGender;
  Phone: string;
  Age: number;
  Provider: UserProvider;
  Role: UserRole;
  Friends?: Types.ObjectId[];
  ProfilePic: string;
  CoverPics: string[];
  ChangeCreditTime: Date;
  ConfirmEmail: boolean;
  DeletedAt: Date;
}

export type IHUser = HydratedDocument<IUser>;

@Schema({
  timestamps: true,
  strictQuery: true,
})
export class User {
  @Prop({ type: String, required: true })
  UserName!: string;
  @Prop({
    type: String,
    required: function (this: IHUser): boolean {
      return this.Provider == UserProvider.System;
    },
  })
  Password!: string;
  @Prop({ type: String, required: true })
  Email!: string;
  @Prop({ type: Number, enum: UserGender, default: UserGender.Male })
  Gender!: UserGender;
  Phone!: String;
  @Prop({ String })
  Age!: Number;
  @Prop({
    type: Number,
    enum: UserProvider,
    default: UserProvider.System,
  })
  Provider!: UserProvider;
  @Prop({
    type: Number,
    required: true,
    enum: UserRole,
    default: UserRole.User,
  })
  Role!: UserRole;

  @Prop([{ type: Types.ObjectId, ref: 'User' }])
  Friends!: [Types.ObjectId];
  @Prop(String)
  ProfilePic!: String;
  @Prop([String])
  CoverPics!: [String];
  @Prop(Date)
  ChangeCreditTime!: Date;
  @Prop({
    type: Boolean,
    default: false,
  })
  ConfirmEmail!: boolean;
  @Prop(Date)
  DeletedAt!: Date;
  @Prop({ type: [{ type: Types.ObjectId, ref: Product.name }] })
  wishList!: Types.ObjectId[];
}

const UserSchema = SchemaFactory.createForClass(User);

const UserModel = MongooseModule.forFeatureAsync([
  {
    name: User.name,
    useFactory(SecurityService) {
      UserSchema.pre(
        'save',
        async function (this: IHUser & { wasNew: boolean }) {
          if (this.isModified('Password')) {
            this.Password = await SecurityService.Hashing({
              PlainText: this.Password,
            });
          }
          if (this.Phone && this.isModified('Phone')) {
            this.Phone = SecurityService.bcrypting({ Value: this.Phone });
          }
          console.log('pre');
          this.wasNew = this.isNew;
        },
      );

      return UserSchema;
    },
    imports: [SecuiryModule],
    inject: [SecurityService],
  },
]);

//if you will use in hook outside service use this
// service that you made inject will come ass An input in useFactory
// const UserModel = MongooseModule.forFeatureAsync([
//   {
//     name: User.name,
//     imports: [JWTModel], //for EX
//     inject: [JWTServise], //for EX
//     useFactory(JWTServise) {
//       UserSchema.pre(
//         'save',
//         async function (this: IHUser & { wasNew: boolean }) {
//           if (this.isModified('Password')) {
//             this.Password = await Hashing({ PlainText: this.Password });
//           }
//           if (this.Phone && this.isModified('Phone')) {
//             this.Phone = bcrypting({ Value: this.Phone });
//           }
//           console.log('pre');
//           this.wasNew = this.isNew;
//         },
//       );
//       return UserSchema;
//     },
//   },
// ]);
export default UserModel;
