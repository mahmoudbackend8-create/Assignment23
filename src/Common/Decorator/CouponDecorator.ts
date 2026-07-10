import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'CouponValidator', async: false })
export class CouponValidator implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    const obj = args.object as any;
    const fromDate = new Date(obj.fromDate);
    const toDate = new Date(obj.toDate);
    const now = new Date();
    return fromDate >= now && fromDate < toDate;
  }
  defaultMessage(args: ValidationArguments) {
    // return `${args.property} not match with ${args.constraints[0]}`;
    return `from date must be reater than to date or equal now and less than toDate`;
  }
}
//implemnt in DTO
