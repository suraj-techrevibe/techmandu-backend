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
    patchEntity,
    Asset, 
} from '@vendure/core';
import { SELLER_REGISTRATION_PLUGIN_OPTIONS } from '../constants';
import { SellerRegistration } from '../entities/seller-registration.entity';
import { PluginInitOptions } from '../types';
import { EventBus } from '@vendure/core';
import { SellerVerifiedEvent } from '../events/seller-verified.event';

interface CreateSellerRegistrationInput {
    panNo: string;
    businessName: string;
    businessRegistrationNo: string;
    address: string;
    ownerName: string;
    phone: string;
    email: string;
    isVerified?: boolean;
    panPhoto: { id: ID }; 
    documents?: { id: ID }[];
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
    panPhoto?: { id: ID }; 
}

@Injectable()
export class SellerRegistrationService {
    constructor(
        private connection: TransactionalConnection,
        private listQueryBuilder: ListQueryBuilder,
        @Inject(SELLER_REGISTRATION_PLUGIN_OPTIONS) private options: PluginInitOptions,
        private eventBus: EventBus,
    ) {}

    findAll(
        ctx: RequestContext,
        options?: ListQueryOptions<SellerRegistration>,
        relations?: RelationPaths<SellerRegistration>,
    ): Promise<PaginatedList<SellerRegistration>> {
        const relationsArray = relations && Array.isArray(relations) ? relations : [];
        const uniqueRelations = Array.from(new Set<string>([...relationsArray, 'panPhoto']));
        
        return this.listQueryBuilder
            .build(SellerRegistration, options, {
                relations:uniqueRelations,
                ctx,
            })
            .getManyAndCount()
            .then(([items, totalItems]) => {
                return {
                    items,
                    totalItems,
                };
            });
    }

    findOne(
        ctx: RequestContext,
        id: ID,
        relations?: RelationPaths<SellerRegistration>,
    ): Promise<SellerRegistration | null> {
        const repository = this.connection.getRepository(ctx, SellerRegistration);
        const relationsArray = relations && Array.isArray(relations) ? relations : [];
        const uniqueRelations = new Set<string>([...relationsArray, 'panPhoto']);
        
        return repository.findOne({
            where: { id },
            relations: Array.from(uniqueRelations),
        });
    }

    async create(
        ctx: RequestContext,
        input: CreateSellerRegistrationInput,
    ): Promise<SellerRegistration> {
        try {
            const repo = this.connection.getRepository(ctx, SellerRegistration);
            
            const { panPhoto,documents, ...otherInputs } = input;
            const normalizedInputs = {
                panNo: otherInputs.panNo?.trim(),
                businessName: otherInputs.businessName?.trim(),
                businessRegistrationNo: otherInputs.businessRegistrationNo?.trim(),
                address: otherInputs.address?.trim(),
                ownerName: otherInputs.ownerName?.trim(),
                phone: otherInputs.phone?.trim(),
                email: otherInputs.email?.trim(),
                isVerified: false
            };

            const entity = repo.create(normalizedInputs);
            
            if (panPhoto && panPhoto.id) {
                 entity.panPhoto = { id: panPhoto.id } as Asset;
            }
            if (documents && documents.length > 0) {
                entity.documents = documents.map(d => ({ id: d.id } as Asset));
            }

            const saved = await repo.save(entity);
            return await assertFound(this.findOne(ctx, saved.id, ['panPhoto', 'documents']));
            
        } catch (err) {
            throw new Error(
                'Error creating seller registration: ' + (err as Error).message,
            );
        }
    }

    async update(ctx: RequestContext, input: UpdateSellerRegistrationInput): Promise<SellerRegistration> {
        const { id, panPhoto, ...otherInputs } = input;
        
        const entity = await this.connection.getEntityOrThrow(ctx, SellerRegistration, id);
        const updatedEntity = patchEntity(entity, otherInputs);
        if (panPhoto && panPhoto.id) {
            updatedEntity.panPhoto = { id: panPhoto.id } as Asset;
        }

        await this.connection.getRepository(ctx, SellerRegistration).save(updatedEntity, { reload: false });
        return assertFound(this.findOne(ctx, updatedEntity.id, ['panPhoto']));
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

    async verify(ctx: RequestContext, id: ID): Promise<{ message: string; success: boolean }> {
        const entity = await this.connection.getEntityOrThrow(ctx, SellerRegistration, id);
        
        if (entity.isVerified) {
            return {
                message: 'Resending seller creation email',
                success: true,
            };
        }
        try {
            entity.isVerified = true;
            await this.connection.getRepository(ctx, SellerRegistration).save(entity);

            this.eventBus.publish(new SellerVerifiedEvent(ctx, entity));

            return {
                message: 'Seller verified successfully',
                success: true,
            };
        } catch (e: any) {
            return {
                message: e.toString(),
                success: false,
            };
        }
    }
}