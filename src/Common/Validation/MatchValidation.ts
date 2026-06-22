import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
  ValidationOptions,
  registerDecorator,
} from 'class-validator';

@ValidatorConstraint({ name: 'MatchConfirmPass', async: false }) //copy
export class ValidateTwoFeilds implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    // console.log({ value, args });
    return value == args.object[args.constraints[0]]; //another way we learnt to access value in object
  }

  defaultMessage(args: ValidationArguments) {
    return `${args.property} Desn.t Match ${args.constraints[0]}`;
  }
}

export function IsMatch( //copy
  constraints: [string],
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints,
      validator: ValidateTwoFeilds,
    });
  };
}
