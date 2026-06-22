import { Body, Controller, Get, Param, Query, Req, Res } from '@nestjs/common';
import { AppService } from './app.service';
import type { Response } from 'express';
import { promisify } from 'node:util';
import { pipeline } from 'node:stream';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // @Get('home{/:id}') //params optional
  // getHello(@Body() requestAtt: any, @Req() req: any): string {
  //   console.log(req.params);

  //   return this.appService.getHello();
  // }







  @Get('uploads/*path') //params optional
   async GetPic(@Param("path") path: any, @Req() req: any,@Query() query:any,@Res() res:Response) {

    const { fileName, downLoad } = query;
    //to downLoad File with its name
    const result = await this.appService.getPics(path)
    if (downLoad == "true") {
      res.setHeader(
        "content-disposition",
        `attachment; fileName=${fileName || path[path.length - 1]}`,
      );
    }
        const pipLinePromise = promisify(pipeline);
    await pipLinePromise(result.Body as NodeJS.ReadableStream, res);

  }
}

  // App.get("/uploads/*path", async (req, res, next) => {

  // });
  // App.get("/Pre-Signed-Upload/*path", async (req, res, next) => {
  //   // console.log(req.params.path);
  //   const { path } = req.params;
  //   const { fileName, downLoad } = req.query;
  //   //data of URL will be in path Key as array
  //   // console.log(req.params.path.join("/")); // merge them as URL
  //   const Key = path.join("/");
  //   const result = await S3BucketService.CreatePreSignedGetFile({
  //     Key,
  //     downLoad: downLoad as string,
  //     fileName: (fileName as string) || (path[path.length - 1] as string),
  //   });

  //   return SuccessResponse({ res, Msg: "Done", data: result });
  //   //we need to write buffer on response - so we need pipeLine
  //   //pipe take res return dist
  //   // console.log({ result });
  //   // const pipLinePromise = promisify(pipeline);

  //   //to downLoad File with its name
  //   // if ((downLoad == "true")) {
  //   //   res.setHeader(
  //   //     "content-disposition",
  //   //     `attachment; fileName=${fileName || path[path.length - 1]}`,
  //   //   );
  //   // }
  //   // await pipLinePromise(result.Body as NodeJS.ReadableStream, res);

  //   //reed from result.Body as NodeJS.ReadableStream, - write in res
  //   // pipeline(result.Body as NodeJS.ReadableStream, res);//old
  //   //pipeline want callBack -- but we makeing aswnk and await -so we will transfere callback to async by (promisify)

  //   //insert key in res header -
  // });