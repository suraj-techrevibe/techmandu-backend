import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  Ctx,
  RequestContext,
  TransactionalConnection,
  Product,
  ProductVariant,
  Allow,
  Permission,
  Translated,
  ProductService,
  ProductVariantService,
  Transaction,
} from '@vendure/core';
import {
  MutationCreateProductArgs,
  MutationCreateProductVariantsArgs,
  MutationUpdateProductArgs,
  MutationUpdateProductVariantArgs,
  MutationUpdateProductVariantsArgs,
} from 'src/plugins/codegen/generated-admin-types';
import { BiddingHistory } from '../../../price-bidding/entities/bidding-history.entity';

@Resolver()
export class AdminProductResolver {
  constructor(
    private connection: TransactionalConnection,
    private productService: ProductService,
    private productVariantService: ProductVariantService,
  ) {}

  @Transaction()
  @Mutation()
  @Allow(Permission.CreateCatalog, Permission.CreateProduct)
  async createProduct(
    @Ctx() ctx: RequestContext,
    @Args() args: MutationCreateProductArgs,
  ): Promise<Translated<Product>> {
    const { input } = args;
    if (ctx.activeUserId === 1) {
      return this.productService.create(ctx, input);
    } else {
      input.enabled = false;
      return this.productService.create(ctx, input);
    }
  }

  @Transaction()
  @Mutation()
  @Allow(Permission.UpdateCatalog, Permission.UpdateProduct)
  async updateProduct(
    @Ctx() ctx: RequestContext,
    @Args() args: MutationUpdateProductArgs,
  ): Promise<Translated<Product>> {
    const { input } = args;

    if (ctx.activeUserId === 1) {
      return await this.productService.update(ctx, input);
    } else {
      const productInstance = await this.productService.findOne(ctx, input.id);
      if (productInstance) {
        (input as any).enabled = (productInstance as any).enabled;
      }
      return await this.productService.update(ctx, input);
    }
  }

  @Transaction()
  @Mutation()
  @Allow(Permission.UpdateCatalog, Permission.UpdateProduct)
  async createProductVariants(
    @Ctx() ctx: RequestContext,
    @Args() args: MutationCreateProductVariantsArgs,
  ): Promise<Array<Translated<ProductVariant>>> {
    const { input } = args;
    if (ctx.activeUserId === 1) {
      return this.productVariantService.create(ctx, input);
    } else {
      const locked = input.map(iv => ({ ...iv, enabled: false}));
      return this.productVariantService.create(ctx, locked);
    }
  }

  @Transaction()
  @Mutation()
  @Allow(Permission.UpdateCatalog, Permission.UpdateProduct)
  async updateProductVariant(
    @Ctx() ctx: RequestContext,
    @Args() args: MutationUpdateProductVariantArgs,
  ): Promise<Translated<ProductVariant>> {
    const { input } = args;

    if (ctx.activeUserId === 1) {
      const variants = await this.productVariantService.update(ctx, [input]);
      return variants[0];
    } else {
      const existing = await this.productVariantService.findOne(ctx, input.id);
      if (existing) {
        
        (input as any).enabled = (existing as any).enabled;
        const initialPrice = (existing as any).price;
        const newPrice = (input as any).price;
        if (initialPrice !== newPrice) {
            // Publish Event for price update notification email
            const existingBidding = await this.connection.getRepository(ctx, BiddingHistory).findOne({
              where: { variantId: input.id as number },
            })

            if(!existingBidding){
              await this.connection.getRepository(ctx, BiddingHistory).save({
                variantId: input.id as number,
                initialPrice: initialPrice,
                finalPrice: newPrice,
                isVerified: false,
              })
            }
            else{
              await this.connection.getRepository(ctx, BiddingHistory).update({
                id: existingBidding.id
              },{
                finalPrice: newPrice,
                isVerified: false,
              })
            }
          
        } 
      }
      const variants = await this.productVariantService.update(ctx, [input]);
      return variants[0];
    }
  }

  @Transaction()
  @Mutation()
  @Allow(Permission.UpdateCatalog, Permission.UpdateProduct)
  async updateProductVariants(
    @Ctx() ctx: RequestContext,
    @Args() args: MutationUpdateProductVariantsArgs,
  ): Promise<Array<Translated<ProductVariant>>> {
    const { input } = args;

    if (ctx.activeUserId === 1) {
      return this.productVariantService.update(ctx, input);
    } else {
      const lockedInputs = await Promise.all(
        input.map(async (iv:any) => {
          const existing = await this.productVariantService.findOne(ctx, iv.id);
          const initialPrice = existing?.price || 0;
          const newPrice = (iv as any).prices[0].price;
          console.log(initialPrice,newPrice)
          if (initialPrice !== newPrice) {
            console.log(`Variant price changed`)
            // Publish Event for price update notification email
            const existingBidding = await this.connection.getRepository(ctx, BiddingHistory).findOne({
              where: { variantId: iv.id as number },
            })

            if(!existingBidding){
              await this.connection.getRepository(ctx, BiddingHistory).save({
                variantId: iv.id as number,
                initialPrice: initialPrice,
                finalPrice: newPrice,
                isVerified: false,
              })
            }
            else{
              await this.connection.getRepository(ctx, BiddingHistory).update({
                id: existingBidding.id
              },{
                finalPrice: newPrice,
                isVerified: false,
              })
            }
          
        } 
          return existing ? { ...iv, enabled: (existing as any).enabled } : iv;
        }),
      );
      return this.productVariantService.update(ctx, lockedInputs);
    }
  }
}
