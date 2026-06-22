import { Injectable } from '@nestjs/common';
import { S3BucketService } from './Common/Services/S3BucketService';
import { promisify } from 'node:util';
import { pipeline } from 'node:stream';

@Injectable()
export class AppService {
  constructor(private _s3bucketService: S3BucketService) {}
  async getPics( path: any) {

    //data of URL will be in path Key as array
    // console.log(req.params.path.join("/")); // merge them as URL
    const Key = path.join('/');
    const result = await this._s3bucketService.GetFile(Key);
    //we need to write buffer on response - so we need pipeLine
    //pipe take res return dist
    // console.log({ result });
    return result;

    //reed from result.Body as NodeJS.ReadableStream, - write in res
    // pipeline(result.Body as NodeJS.ReadableStream, res);//old
    //pipeline want callBack -- but we makeing aswnk and await -so we will transfere callback to async by (promisify)

    //insert key in res header -
  }
}
