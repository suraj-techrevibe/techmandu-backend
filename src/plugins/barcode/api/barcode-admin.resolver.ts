import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Permission } from '@vendure/common/lib/generated-types';
import { ID } from '@vendure/common/lib/shared-types';
import { Allow, Ctx, RequestContext, Transaction } from '@vendure/core';
import { BarcodeService } from '../services/barcode.service';

@Resolver()
export class BarcodeAdminResolver {
    constructor(private barcodeService: BarcodeService) {}

    @Transaction()
    @Mutation()
    async posOrder(
        @Ctx() ctx: RequestContext,
        @Args('input') input: {serialCode: string, requestToken: string}
    ): Promise<{ success: boolean; message: string }> {
        const { serialCode, requestToken } = input;
        const result = await this.barcodeService.posOrder(ctx, serialCode, requestToken);
        return result
    }
    @Query()
    async searchProductVariantBySerialCode(
        @Ctx() ctx: RequestContext,
        @Args('serialCode') serialCode: string
    ): Promise<{ id: ID; name: string } | null> {
        return this.barcodeService.searchProductVariantBySerialCode(ctx, serialCode);
    }
}
