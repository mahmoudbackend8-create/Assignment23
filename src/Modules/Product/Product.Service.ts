import {
  BadRequestException,
  ConflictException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateProductDTO } from './DTO/CreateProduct.DTO';
import { DiscountEnum } from 'src/Common/Enums/DiscountEnum';
import { ProductRepo } from 'src/Repo/Product.Dbrepo';
import slugify from 'slugify';
import { Types } from 'mongoose';
import { UpdateProductDTO } from './DTO/UpdateProduct.DTO';
import { S3BucketService } from 'src/Common/Services/S3BucketService';
import { IHUser } from 'src/Models/UserModel';
import { UserRepo } from 'src/Repo/User.Dbrepo';
@Injectable()
export class ProductService {
  constructor(
    private readonly _productRepo: ProductRepo,
    private readonly _s3BucketService: S3BucketService,
    private readonly _userRepo: UserRepo,
  ) {}

  validateDiscount(discount, price: number) {
    let priceAfterDiscount: number = price;
    if (discount) {
      if (
        (discount.type == DiscountEnum.Percentage && discount.amount > 100) ||
        (discount.type == DiscountEnum.Static && discount.amount > price)
      ) {
        throw new BadRequestException('Invalid Discount Amount');
      }
      priceAfterDiscount = this._productRepo.CalcPriceAfterDis(
        discount.type,
        price,
        discount.amount,
      );
    }
    return priceAfterDiscount;
  }
  async CreateProduct(
    bodyData: CreateProductDTO,
    Image: Express.Multer.File[],
  ) {
    let priceAfterDiscount: number = this.validateDiscount(
      bodyData.discount,
      bodyData.price,
    );

    const IsNameExist = await this._productRepo.findOne({
      filter: { name: bodyData.name },
    });
    if (IsNameExist) {
      throw new ConflictException('Product Already Exist');
    }
    const [category, subCategory, brand] = await Promise.all([
      this._productRepo.CheckCategory(bodyData.category),
      this._productRepo.CheckSubCategory(
        bodyData.subCategory,
        bodyData.category,
      ),
      this._productRepo.CheckBrand(bodyData.brand),
    ]);
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    if (!subCategory) {
      throw new NotFoundException('subCategory not found');
    }
    if (!brand) {
      throw new NotFoundException('brand not found');
    }

    const product = await this._productRepo.Create({
      data: {
        ...bodyData,
        Image,
        priceAfterDiscount,
        slug: slugify(bodyData.name),
      },
    });
    return {
      data: { product, message: 'Created', StatusCode: HttpStatus.CREATED },
    };
  }
  async UpdateProduct(
    id: Types.ObjectId,
    bodyData: UpdateProductDTO,
    images: string[],
  ) {
    const product = await this._productRepo.findById({ id: id });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    const priceAfterDiscount = this.validateDiscount(
      bodyData.discount || product.discount,
      bodyData.price || product.price,
    );
    product.price = bodyData.price || product.price;
    product.discount = bodyData.discount || product.discount;
    product.price = priceAfterDiscount;
    if (bodyData.deleteImage?.length) {
      await this._s3BucketService.DeleteFiles(
        bodyData.deleteImage.map((ele) => {
          return { Key: ele };
        }),
      );
      product.galarry = product.galarry.filter((ele) => {
        return !bodyData.deleteImage?.includes(ele);
      });
    }
    if (bodyData.name) {
      const IsNameExist = await this._productRepo.findOne({
        filter: { name: bodyData.name, _id: { $ne: id } },
      });
      if (IsNameExist) {
        throw new ConflictException('The Name Already Exist');
      }
    }
    product.name = bodyData.name as string;
    product.slug = slugify(bodyData.name as string);
    if (images?.length) {
      product.galarry.push(...images);
    }
    product.isActive = bodyData.isActive ?? product.isActive;
    await product.save();
    return {
      data: {
        statusCode: HttpStatus.OK,
        product,
        message: 'Updated',
      },
    };
  }
  async addToWishList(id: Types.ObjectId, user: IHUser) {
    const product = await this._productRepo.findById({ id: id });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    let isExist: boolean = false;
    const productExist = await this._userRepo.findOneAndUpdate({
      filter: { _id: user._id, wishList: { $in: [id] } },
      update: { $pull: { wishList: id } },
    });
    if (!productExist) {
      await this._userRepo.findOneAndUpdate({
        filter: { _id: user._id },
        update: { $addToSet: { wishList: id } },
      });
      isExist = true;
    }
    return isExist == true
      ? { message: 'Added To WishList' }
      : { message: 'Removed To WishList' };
  }
}
