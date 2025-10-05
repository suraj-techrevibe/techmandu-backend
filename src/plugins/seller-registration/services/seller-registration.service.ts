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
import { SELLER_REGISTRATION_PLUGIN_OPTIONS } from '../constants';
import { SellerRegistration } from '../entities/seller-registration.entity';
import { PluginInitOptions } from '../types';

// These can be replaced by generated types if you set up code generation
interface CreateSellerRegistrationInput {
    panNo: string;
    businessName: string;
    businessRegistrationNo: string;
    address: string;
    ownerName: string;
    phone: string;
    email: string;
    // Define the input fields here
}
interface UpdateSellerRegistrationInput {
    id: ID;
    panNo?: string;
    businessName?: string;
    businessRegistrationNo?: string;
    address?: string;
    ownerName?: string;
    phone?: string;
    email?: string;
    // Define the input fields here
}

@Injectable()
export class SellerRegistrationService {
    constructor(
        private connection: TransactionalConnection,
        private listQueryBuilder: ListQueryBuilder, @Inject(SELLER_REGISTRATION_PLUGIN_OPTIONS) private options: PluginInitOptions
    ) { }

    findAll(
        ctx: RequestContext,
        options?: ListQueryOptions<SellerRegistration>,
        relations?: RelationPaths<SellerRegistration>,
    ): Promise<PaginatedList<SellerRegistration>> {
        return this.listQueryBuilder
            .build(SellerRegistration, options, {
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
        relations?: RelationPaths<SellerRegistration>,
    ): Promise<SellerRegistration | null> {
        return this.connection
            .getRepository(ctx, SellerRegistration)
            .findOne({
                where: { id },
                relations,
            });
    }

    async create(
        ctx: RequestContext,
        input: CreateSellerRegistrationInput,
    ): Promise<SellerRegistration> {
        try {
            const repo = this.connection.getRepository(ctx, SellerRegistration);
            const normalized: CreateSellerRegistrationInput = {
                ...input,
                panNo: input.panNo?.trim(),
                businessName: input.businessName?.trim(),
                businessRegistrationNo: input.businessRegistrationNo?.trim(),
                address: input.address?.trim(),
                ownerName: input.ownerName?.trim(),
                phone: input.phone?.trim(),
                email: input.email?.trim(),
            };
            const entity = repo.create(normalized);
            const saved = await repo.save(entity);
            const created = await assertFound(this.findOne(ctx, saved.id));
            return created;
        } catch (err) {
            throw new Error(
                'Error creating seller registration: ' + (err as Error).message,
            );
        }
    }


    async update(ctx: RequestContext, input: UpdateSellerRegistrationInput): Promise<SellerRegistration> {
        const entity = await this.connection.getEntityOrThrow(ctx, SellerRegistration, input.id);
        const updatedEntity = patchEntity(entity, input);
        await this.connection.getRepository(ctx, SellerRegistration).save(updatedEntity, { reload: false });
        return assertFound(this.findOne(ctx, updatedEntity.id));
    }

    async delete(ctx: RequestContext, id: ID): Promise<DeletionResponse> {
        const entity = await this.connection.getEntityOrThrow(ctx, SellerRegistration, id);
        try {
            await this.connection.getRepository(ctx, SellerRegistration).remove(entity);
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
