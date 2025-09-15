import { Injectable } from "@nestjs/common";
import axios, { AxiosError } from "axios";
import {
  OrderService,
  TransactionalConnection,
  RequestContext,
  ShippingCalculationResult,
  ID,
  Order,
  GlobalSettingsService,
} from "@vendure/core";

@Injectable()
export class NcmService {
  constructor(
    private readonly orderService: OrderService,
    private readonly connection: TransactionalConnection,
    private globalSettingService: GlobalSettingsService
  ) {}

  async getDeliveryAmount(
    ctx: RequestContext,
    destination: string,
    type: string
  ): Promise<ShippingCalculationResult> {
    const authToken = process.env.NCM_KEY;
    const config = await this.globalSettingService.getSettings(ctx);
    const creation = config.customFields.creationBranch;

    try {
      const response = await axios.get(
        "https://demo.nepalcanmove.com/api/v1/shipping-rate",
        {
          params: {
            creation,
            destination,
            type,
          },
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      const charge = response.data.charge;
      console.log("API charge:", charge);
      const chargeNumber = parseFloat(charge);

      const finalCharge = chargeNumber * 100;
      console.log("Final charge:", finalCharge);

      return {
        price: finalCharge,
        priceIncludesTax: false,
        taxRate: 0,
      };
    } catch (error) {
      console.error("Error fetching delivery charge:", error);
      return {
        price: 0,
        priceIncludesTax: false,
        taxRate: 0,
      };
      // throw new Error(
      //   "Failed to fetch delivery charge, Check destination and creation Branch"
      // );
    }
  }
  async createDelivery(ctx: RequestContext, orderIds: ID[]) {
    const authToken = process.env.NCM_KEY;
    const config = await this.globalSettingService.getSettings(ctx);
    const creation = config.customFields.creationBranch;

    for (const orderId of orderIds) {
      const order = await this.connection.getRepository(ctx, Order).findOne({
        where: {
          id: orderId,
        },
        relations: ["customer"],
      });

      if (!order) {
        console.error(`Order with ID ${orderId} not found`);
        continue;
      }

      const params = {
        name: order.customer?.firstName + " " + order.customer?.lastName,
        phone: order.customer?.phoneNumber,
        phone2: "",
        cod_charge: order.total,
        address: order.shippingAddress?.streetLine1 || "",
        fbranch: creation,
        branch: order.customFields.destinationBranch,
        package: "PackageType",
        vref_id: "VREF234",
        instruction: "Delivery Instructions",
      };

      try {
        const response = await axios.post(
          "https://demo.nepalcanmove.com/api/v1/order/create",
          params,
          {
            headers: {
              Authorization: `Token  ${authToken}`,
            },
          }
        );

        console.log(`Order ${orderId} created successfully:`, response.data);
        order.customFields.ncmTrackingId = response.data.orderid;
        await this.connection.getRepository(ctx, Order).save(order);
        return response.data.orderid;
      } catch (error) {
        if (axios.isAxiosError(error)) {
          console.error("Error response:", error.response?.data);

          console.error("Error Message:", error.response?.data?.Message);
          return {
            message: error,
            errorCode: error.response?.data?.Error,
          };
        } else {
          return {
            message: error,
          };
        }
      }
    }
  }
  async getOrderStatus(orderId: ID): Promise<any> {
    const authToken = process.env.NCM_KEY;

    try {
      const response = await axios.get(
        "https://demo.nepalcanmove.com/api/v1/order/status",
        {
          params: {
            id: orderId,
          },
          headers: {
            Authorization: `Token ${authToken}`,
          },
        }
      );

      console.log(`Order status for ${orderId}:`, response.data[0]);
      return response.data[0];
    } catch (error) {
      console.error("Error fetching order status:", error);
      throw new Error("Failed to fetch order status");
    }
  }
  async AddNcmBranchToOrder(
    ctx: RequestContext,
    destinationBranch: string,
    orderId: ID
  ) {
    try {
      const order = await this.connection.getRepository(ctx, Order).findOne({
        where: {
          id: orderId,
        },
        relations: ["lines"],
      });
      if (!order) {
        return {
          message: `No such order Found`,
          status: false,
        };
      }
      order.customFields.destinationBranch = destinationBranch;
      await this.connection.getRepository(ctx, Order).save(order);
      return {
        message: "Ncm Branches Addedd Successfully",
        status: true,
      };
    } catch (e: any) {
      console.log(e);
      return {
        message: e.message,
        status: false,
      };
    }
  }
  async addNote(ctx: RequestContext, note: string, orderID: ID) {
    try {
      const order = await this.connection.getRepository(ctx, Order).findOne({
        where: {
          id: orderID,
        },
        relations: ["lines"],
      });
      if (!order) {
        return {
          message: "No such order Found",
          status: false,
        };
      }
      order.customFields.orderNotes = note;
      await this.connection.getRepository(ctx, Order).save(order);
      return {
        message: "Success",
        status: true,
      };
    } catch (e) {
      console.log(e);

      return {
        message: "Failed",
        status: false,
      };
    }
  }
  async valleyStatus(ctx: RequestContext, outOfValley: boolean, orderID: ID) {
    try {
      const order = await this.connection.getRepository(ctx, Order).findOne({
        where: {
          id: orderID,
        },
        relations: ["lines"],
      });
      if (!order) {
        return {
          message: "No such order Found",
          status: false,
        };
      }
      order.customFields.outOfValley = outOfValley;
      await this.connection.getRepository(ctx, Order).save(order);
      return {
        message: "Success",
        status: true,
      };
    } catch (e) {
      console.log(e);

      return {
        message: "Failed",
        status: false,
      };
    }
  }
}
