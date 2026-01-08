import { Injectable, OnModuleInit } from "@nestjs/common";
import {
  EventBus,
  FulfillmentService,
  OrderService,
  PaymentStateTransitionEvent,
} from "@vendure/core";

@Injectable()
export class PaymentSuccessResolver implements OnModuleInit {
  constructor(
    private eventBus: EventBus,
    private orderService: OrderService,
    private fulfillmentService: FulfillmentService,
  ) {}

  onModuleInit() {
    this.eventBus
      .ofType(PaymentStateTransitionEvent)
      .subscribe(async (event) => {
        try {
          if (event.toState !== "Settled") {
            return;
          }
          const ctx = event.ctx;
          const orderId = event.payment.order.id;
          const order = await this.orderService.findOne(ctx, orderId);

          console.log("order", order);

          if (!order || order.shippingLines.length === 0) return;

          if (order && order?.fulfillments.length > 0) return;

          const shippingMethod = order.shippingLines[0].shippingMethod;

          console.log("shippingMethod", shippingMethod);

          if (shippingMethod.code !== "pick-up") {
            return;
          }

          const pickupTime = (shippingMethod.customFields as any)?.pickupTime;

          if (!pickupTime) {
            return;
          }

          let response = await this.fulfillmentService.create(
            ctx,
            [order],
            order.lines.map((line) => ({
              orderLineId: line.id,
              quantity: line.quantity,
            })),
            {
              code: "pickup-fulfillment",
              arguments: [
                {
                  name: "pickupTime",
                  value: pickupTime,
                },
              ],
            },
          );
          console.log("response", response);
        } catch (error) {
          console.log(
            "error occured",
            error instanceof Error ? error.message : error,
          );
        }
      });
  }
}
