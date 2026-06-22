import { Injectable } from '@nestjs/common';
import { S3BucketService } from 'src/Common/Services/S3BucketService';
import { IHUser } from 'src/Models/UserModel';

@Injectable()
export class UserService {
  constructor(private _s3bucketService: S3BucketService) {}
  public async UploadProfilePic(BodyData: any, User: IHUser) {
    // const key = await this._S3BucketService.UploadLargeFile({
    //   file,
    //   path: `User/${User._id}/ProfilePics`,
    //   UploadApproach:StorageApproachEnum.Disk
    // });
    const { Key, URL } = await this._s3bucketService.CreatePresignURLUploadFile(
      {
        originalname: BodyData.originalname,
        ContentType: BodyData.ContentType,
        path: `User/${User._id}/ProfilePics`,
      },
    ); /*
    stopped code because we made lambda function that will update if link used to upload
    if (User.ProfilePic) {
      await this._S3BucketService.DeleteFile(User.ProfilePic);
    }
    User.ProfilePic = Key;
    await User.save();
   
    */
    return { Key, URL };
  }
  public async UploadCoverPic(files: Express.Multer.File[], User: IHUser) {
    //  for (const file of files) {
    //    const key = await this._S3BucketService.UploadLargeFile({ file, path: "User" });
    //  }
    //for of will raise files one by one - instead of that we used Promise all to raise them at same time
    // const Keys = await Promise.all(
    //   files.map((file) => {
    //     return this._S3BucketService.UploadLargeFile({ file, path: "User" });
    //   }),
    // );
    /*
    we will use it in s3Buckets
    */
    const Keys = await this._s3bucketService.UploadFiles({
      files,
      path: `User/${User._id}/CoverPics`,
    });
    if (User.CoverPics.length > 0) {
      await Promise.all(
        User.CoverPics.map((CoverPics) => {
          return this._s3bucketService.DeleteFile(CoverPics);
        }),
      );
    }
    User.CoverPics = Keys;
    await User.save();
    return Keys;
  }
}
