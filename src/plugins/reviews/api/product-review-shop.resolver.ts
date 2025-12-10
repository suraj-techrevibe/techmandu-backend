import { Args, Mutation, Resolver } from "@nestjs/graphql";
import {
  Ctx,
  Customer,
  CustomerService,
  ListQueryBuilder,
  Product,
  ProductVariant,
  RequestContext,
  Transaction,
  TransactionalConnection,
} from "@vendure/core";

import { ProductReview } from "../entities/product-review.entity";
import {
  DeletionResult,
  MutationDeleteProductReviewArgs,
  MutationSubmitProductReviewArgs,
  MutationUpdateProductReviewArgs,
  MutationVoteOnReviewArgs,
} from "../../codegen/generated-shop-types";

@Resolver()
export class ProductReviewShopResolver {
  constructor(
    private connection: TransactionalConnection,
    private customerService: CustomerService,
    private listQueryBuilder: ListQueryBuilder,
  ) {}

  @Transaction()
  @Mutation()
  async submitProductReview(
    @Ctx() ctx: RequestContext,
    @Args() { input }: MutationSubmitProductReviewArgs,
  ) {
    const review = this.connection
      .getRepository(ctx, ProductReview)
      .create(input);
    const product = await this.connection.getEntityOrThrow(
      ctx,
      Product,
      input.productId,
    );
    review.product = product;
    review.state = "new";
    if (input.variantId) {
      const variant = await this.connection.getEntityOrThrow(
        ctx,
        ProductVariant,
        input.variantId,
      );
      review.productVariant = variant;
    }
    if (ctx.activeUserId) {
      const customer = await this.customerService.findOneByUserId(
        ctx,
        ctx.activeUserId,
      );
      review.author = customer as Customer;
      if (!review.authorName && customer) {
        review.authorName = customer.firstName + " " + customer.lastName;
      }
    }
    return this.connection.getRepository(ctx, ProductReview).save(review);
  }

  @Transaction()
  @Mutation()
  async updateProductReview(
    @Ctx() ctx: RequestContext,
    @Args() { input }: MutationUpdateProductReviewArgs,
  ) {
    const review = await this.connection.getEntityOrThrow(
      ctx,
      ProductReview,
      input.id,
    );
    if (!ctx.activeUserId) {
      throw new Error("No active user");
    }
    const theCustomer = await this.customerService.findOneByUserId(
      ctx,
      ctx.activeUserId,
    );
    if (!theCustomer) {
      throw new Error("No active customer");
    }
    if (review.author.id !== theCustomer.id) {
      throw new Error("Not the review author");
    }
    if (input.summary) {
      review.summary = input.summary;
    }
    if (input.body) {
      review.body = input.body;
    }
    if (input.rating) {
      review.rating = input.rating;
    }
    return this.connection.getRepository(ctx, ProductReview).save(review);
  }

  @Transaction()
  @Mutation()
  async deleteProductReview(
    @Ctx() ctx: RequestContext,
    @Args() { id }: MutationDeleteProductReviewArgs,
  ) {
    const review = await this.connection.getEntityOrThrow(
      ctx,
      ProductReview,
      id,
    );
    if (!ctx.activeUserId) {
      throw new Error("No active user");
    }
    const theCustomer = await this.customerService.findOneByUserId(
      ctx,
      ctx.activeUserId,
    );
    if (!theCustomer) {
      throw new Error("No active customer");
    }
    if (review.author.id !== theCustomer.id) {
      throw new Error("Not the review author");
    }
    await this.connection.getRepository(ctx, ProductReview).remove(review);
    return {
      result: DeletionResult.DELETED,
    };
  }

  @Transaction()
  @Mutation()
  async voteOnReview(
    @Ctx() ctx: RequestContext,
    @Args() { id, vote }: MutationVoteOnReviewArgs,
  ) {
    const review = await this.connection.getEntityOrThrow(
      ctx,
      ProductReview,
      id,
      {
        relations: ["product"],
        where: {
          state: "approved",
        },
      },
    );
    if (vote) {
      review.upvotes++;
    } else {
      review.downvotes++;
    }
    return this.connection.getRepository(ctx, ProductReview).save(review);
  }
}
