import {
  CancelPaymentResult,
  CancelPaymentErrorResult,
  CreatePaymentResult,
  PaymentMethodHandler,
  SettlePaymentResult,
  SettlePaymentErrorResult,
  LanguageCode,
} from '@vendure/core';

export const qrPaymentHandler = new PaymentMethodHandler({
  code: 'qr-payment-method',
  description: [
    {
      languageCode: LanguageCode.en,
      value: 'Static QR Payment',
    },
  ],
  args: {
    qrImageUrl: {
      type: 'string',
      label: [
        {
          languageCode: LanguageCode.en,
          value: 'QR Image URL',
        },
      ],
      description: [
        {
          languageCode: LanguageCode.en,
          value: 'Public URL of the static QR image to show to the customer.',
        },
      ],
    },
  },

  // Just return the static QR image info, no external calls
  createPayment: async (
    ctx,
    order,
    amount,
    args,
    metadata
  ): Promise<CreatePaymentResult> => {
    const channel = ctx.channel.customFields.manualPaymentQrImage

    return {
      amount,
      state: 'Authorized' as const, 
      transactionId: order.code,
      metadata: {
        public: {
          qrImageUrl: args.qrImageUrl,
        },
      },
    };

    
  },

  // Admin can "settle" manually; we just accept it
  settlePayment: async (
    ctx,
    order,
    payment,
    args
  ): Promise<SettlePaymentResult | SettlePaymentErrorResult> => {
    return { success: true };
  },

  // Optional: cancelling just always succeeds
  cancelPayment: async (
    ctx,
    order,
    payment,
    args
  ): Promise<CancelPaymentResult | CancelPaymentErrorResult> => {
    return { success: true };
  },
});
