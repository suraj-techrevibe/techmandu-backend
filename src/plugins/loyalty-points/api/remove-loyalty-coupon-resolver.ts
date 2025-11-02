import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Ctx, RequestContext, TransactionalConnection, Product, OrderLine, Transaction, Allow, Permission, Order, ActiveOrderService, ACTIVE_ORDER_INPUT_FIELD_NAME, OrderService, PromotionService } from '@vendure/core';
import { MutationApplyCouponCodeArgs } from 'src/plugins/codegen/generated-shop-types';

type ActiveOrderArgs = { [ACTIVE_ORDER_INPUT_FIELD_NAME]?: any };

@Resolver()
export class ShopApiResolver {
  constructor(
    private connection: TransactionalConnection,
    private activeOrderService: ActiveOrderService,
    private orderService: OrderService,
    private promotionService: PromotionService,
  ) { }

   @Transaction()
    @Mutation()
    @Allow(Permission.UpdateOrder, Permission.Owner)
    async removeCouponCode(
        @Ctx() ctx: RequestContext,
        @Args() args: MutationApplyCouponCodeArgs & ActiveOrderArgs,
    ): Promise<Order> {
        const order = await this.activeOrderService.getActiveOrder(
            ctx,
            args[ACTIVE_ORDER_INPUT_FIELD_NAME],
            true,
        );

        const promotions = await this.promotionService.getActivePromotionsOnOrder(ctx, order.id);

        const isLoyaltyPromotion = promotions.find(promo => promo.conditions.some(cond => cond.code === "customer_loyalty_min_points") && promo.actions.some(action => action.code === "order_discount_per_loyalty_point"))
        if(isLoyaltyPromotion && isLoyaltyPromotion.couponCode == args.couponCode){
          await this.orderService.updateCustomFields(ctx, order.id, {
            loyaltyPointsRedeemed: 0
          })
        }
        return this.orderService.removeCouponCode(ctx, order.id, args.couponCode);
    }
  
}
