import {
  CancelPaymentResult,
  CancelPaymentErrorResult,
  CreatePaymentResult,
  PaymentMethodHandler,
  SettlePaymentResult,
  SettlePaymentErrorResult,
  VendureConfig,
  LanguageCode,
} from "@vendure/core";
import axios from "axios";

const khaltiPaymentHandler = new PaymentMethodHandler({
  code: "khalti-payment-method",
  description: [
    {
      languageCode: LanguageCode.en,
      value: "Khalti Payment Provider",
    },
  ],
  args: {
    secretKey: { type: "string" },
  },

  createPayment: async (
    ctx,
    order,
    amount,
    args,
    metadata
  ): Promise<CreatePaymentResult> => {
    try {
      console.log("hereee");
      const { data } = await axios.post(
        "https://a.khalti.com/api/v2/epayment/initiate/",
        {
          return_url: `https://itlinx-store.hyperce.io/payment/callback`,
          website_url: "https://staging.ordernow.com.np",
          amount: amount,
          purchase_order_id: order.code,
          purchase_order_name: `Order #${order.id}`,
          customer_info: {
            name: "Customer Name",
            email: "customer@example.com",
            phone: "9800000000",
          },
          product_details: [
            {
              identity: "product_id",
              name: "Product Name",
              total_price: amount,
              quantity: 1,
              unit_price: amount,
            },
          ],
          merchant_username: "merchant_name",
        },
        {
          headers: {
            Authorization: `key live_secret_key_68791341fdd94846a146f0457ff7b455`,
            "Content-Type": "application/json",
          },
        }
      );
      console.log(data);

      return {
        amount,
        state: "Authorized" as const,
        transactionId: data.pidx,
        metadata: {
          public: {
            paymentUrl: data.payment_url,
          },
        },
      };
    } catch (err: any) {
      console.log(err);
      return {
        amount,
        state: "Declined" as const,
        metadata: {
          errorMessage: err.message,
        },
      };
    }
  },

  settlePayment: async (
    ctx,
    order,
    payment,
    args
  ): Promise<SettlePaymentResult | SettlePaymentErrorResult> => {
    try {
      const response = await axios.post(
        "https://a.khalti.com/api/v2/epayment/lookup/",
        {
          pidx: payment.transactionId,
        },
        {
          headers: {
            Authorization: `key live_secret_key_68791341fdd94846a146f0457ff7b455`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.status === "Completed") {
        return { success: true };
      } else {
        return {
          success: false,
          errorMessage: "Payment settlement failed",
        };
      }
    } catch (err: any) {
      console.log(err);
      return {
        success: false,
        errorMessage: err.message,
      };
    }
  },

  cancelPayment: async (
    ctx,
    order,
    payment,
    args
  ): Promise<CancelPaymentResult | CancelPaymentErrorResult> => {
    try {
      const response = await axios.post(
        "https://a.khalti.com/api/v2/epayment/cancel/",
        {
          id: payment.transactionId,
        },
        {
          headers: {
            Authorization: `key live_secret_key_68791341fdd94846a146f0457ff7b455`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.success) {
        return { success: true };
      } else {
        return {
          success: false,
          errorMessage: "Payment cancellation failed",
        };
      }
    } catch (err: any) {
      return {
        success: false,
        errorMessage: err.message,
      };
    }
  },
});

export { khaltiPaymentHandler };
