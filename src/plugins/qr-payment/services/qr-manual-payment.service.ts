import { Inject, Injectable } from '@nestjs/common';
import { ID, Product, RequestContext, TransactionalConnection } from '@vendure/core';
import { QR_PAYMENT_PLUGIN_OPTIONS } from '../constants';
import { PluginInitOptions } from '../types';

@Injectable()
export class QrManualPaymentService {
    constructor(private connection: TransactionalConnection, @Inject(QR_PAYMENT_PLUGIN_OPTIONS) private options: PluginInitOptions) {}

    async addQrPaymentProof(ctx: RequestContext, assetId: ID, orderCode: string) {
        return {
            success: true,
            message: 'QR payment proof added successfully',
        }
    }
}
