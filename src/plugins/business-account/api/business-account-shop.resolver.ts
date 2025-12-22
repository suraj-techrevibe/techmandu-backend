import { Args, Mutation, Resolver } from '@nestjs/graphql';
import {
  Ctx,
  RequestContext,
  CustomerService,
  Transaction,

} from '@vendure/core';
import {
  ErrorCode,
  RegisterCustomerAccountResult,
  RegisterCustomerInput,
} from '../../codegen/generated-shop-types';

@Resolver()
export class BusinessAccountShopResolver {
  constructor(private customerService: CustomerService) {}

  @Mutation()
  @Transaction()
  async registerCustomerAccount(
    @Ctx() ctx: RequestContext,
    @Args() args: { input: RegisterCustomerInput },
  ): Promise<RegisterCustomerAccountResult> {
    const { input } = args;

    if (input.isBusiness) {
      if (!input.firstName) {
        return {
          __typename: 'NativeAuthStrategyError',
          errorCode: ErrorCode.INVALID_CREDENTIALS_ERROR,
          message: 'Business name (first name) is required for business accounts',
        };
      }
      if (!input.emailAddress) {
        return {
          __typename: 'NativeAuthStrategyError',
          errorCode: ErrorCode.INVALID_CREDENTIALS_ERROR,
          message: 'Email address is required for business accounts',
        };
      }
      if (!input.phoneNumber) {
        return {
          __typename: 'NativeAuthStrategyError',
          errorCode: ErrorCode.INVALID_CREDENTIALS_ERROR,
          message: 'Contact number is required for business accounts',
        };
      }
      if (!input.vatPan) {
        return {
          __typename: 'NativeAuthStrategyError',
          errorCode: ErrorCode.INVALID_CREDENTIALS_ERROR,
          message: 'VAT/PAN number is required for business accounts',
        };
      }
    }

    const registrationInput = {
      emailAddress: input.emailAddress,
      password: input.password,
      firstName: input.firstName,
      lastName: input.lastName,
      phoneNumber: input.phoneNumber,
      title: input.title,
      customFields: {
        ...(input.customFields || {}),
        ...(input.isBusiness
          ? {
              isBusiness: true,
              vatPan: input.vatPan,
              isVerified: false,
            }
          : {
              isBusiness: false,
            }),
      },
    };

    const result = await this.customerService.registerCustomerAccount(ctx, registrationInput );

    return result as RegisterCustomerAccountResult;
  }
}

