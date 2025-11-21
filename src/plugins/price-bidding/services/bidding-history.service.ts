import { Inject, Injectable } from '@nestjs/common';
import { DeletionResponse, DeletionResult } from '@vendure/common/lib/generated-types';
import { ID, PaginatedList } from '@vendure/common/lib/shared-types';
import {
    ListQueryBuilder,
    ListQueryOptions,
    RelationPaths,
    RequestContext,
    TransactionalConnection,
    assertFound,
    patchEntity
} from '@vendure/core';
import { PRICE_BIDDING_PLUGIN_OPTIONS } from '../constants';
import { BiddingHistory } from '../entities/bidding-history.entity';
import { PluginInitOptions } from '../types';

// These can be replaced by generated types if you set up code generation
interface CreateBiddingHistoryInput {
    variantId: number;
    initialPrice: number;
    finalPrice: number;
    isVerified: boolean;
    // Define the input fields here
}
interface UpdateBiddingHistoryInput {
    id: ID;
    variantId?: number;
    initialPrice?: number;
    finalPrice?: number;
    isVerified?: boolean;
    // Define the input fields here
}

@Injectable()
export class BiddingHistoryService {
    constructor(
        private connection: TransactionalConnection,
        private listQueryBuilder: ListQueryBuilder, @Inject(PRICE_BIDDING_PLUGIN_OPTIONS) private options: PluginInitOptions
    ) {}

    findAll(
        ctx: RequestContext,
        options?: ListQueryOptions<BiddingHistory>,
        relations?: RelationPaths<BiddingHistory>,
    ): Promise<PaginatedList<BiddingHistory>> {
        return this.listQueryBuilder
            .build(BiddingHistory, options, {
                relations,
                ctx,
            }
            ).getManyAndCount().then(([items, totalItems]) => {
                return {
                    items,
                    totalItems,
                }
            }
            );
    }

    findOne(
        ctx: RequestContext,
        id: ID,
        relations?: RelationPaths<BiddingHistory>,
    ): Promise<BiddingHistory | null> {
        return this.connection
            .getRepository(ctx, BiddingHistory)
            .findOne({
                where: { id },
                relations,
            });
    }

    async create(ctx: RequestContext, input: CreateBiddingHistoryInput): Promise<BiddingHistory> {
        const newEntity = await this.connection.getRepository(ctx, BiddingHistory).save(input);
        return assertFound(this.findOne(ctx, newEntity.id));
    }

    async update(ctx: RequestContext, input: UpdateBiddingHistoryInput): Promise<BiddingHistory> {
        const entity = await this.connection.getEntityOrThrow(ctx, BiddingHistory, input.id);
        const updatedEntity = patchEntity(entity, input);
        await this.connection.getRepository(ctx, BiddingHistory).save(updatedEntity, { reload: false });
        return assertFound(this.findOne(ctx, updatedEntity.id));
    }

    async delete(ctx: RequestContext, id: ID): Promise<DeletionResponse> {
        const entity = await this.connection.getEntityOrThrow(ctx, BiddingHistory, id);
        try {
            await this.connection.getRepository(ctx, BiddingHistory).remove(entity);
            return {
                result: DeletionResult.DELETED,
            };
        } catch (e: any) {
            return {
                result: DeletionResult.NOT_DELETED,
                message: e.toString(),
            };
        }
    }
}
