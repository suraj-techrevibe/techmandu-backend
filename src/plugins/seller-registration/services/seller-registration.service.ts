import { Inject, Injectable } from '@nestjs/common';
import { DeletionResponse, DeletionResult, LanguageCode } from '@vendure/common/lib/generated-types';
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
    PasswordCipher,
    AdministratorService,
    EventBus,
    InternalServerError,
    NativeAuthenticationMethod,
    User,
    RequestContextService, 
} from '@vendure/core';
import { SELLER_REGISTRATION_PLUGIN_OPTIONS } from '../constants';
import { SellerRegistration } from '../entities/seller-registration.entity';
import { PluginInitOptions } from '../types';
import { SellerRegistrationVerifiedEvent } from '../events/seller-registration-verified.event';
import { nanoid } from 'nanoid';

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
        private ctxService: RequestContextService,
        private passwordCipher: PasswordCipher,
        private administratorService:AdministratorService,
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


async legacyCreate(
  ctx: RequestContext,
  input: any,
) {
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
      isVerified: false,
    };

    if (!normalized.email || !normalized.businessName || !normalized.panNo) {
      return new InternalServerError('Missing required fields: email, businessName, panNo');
    }

    const existingEmail = await repo.findOne({
      where: { email: normalized.email, isVerified: true },
    });
    if (existingEmail) {
      return new InternalServerError(`${normalized.email} already exists`);
    }

    const existingBusiness = await repo.findOne({
      where: { businessName: normalized.businessName, isVerified: true },
    });
    if (existingBusiness) {
      return new InternalServerError(`${normalized.businessName} already exists`);
    }
    const entity = repo.create(normalized);
    const saved = await repo.save(entity);
    const created = await this.findOne(ctx, saved.id);
    if (!created) {
      return new InternalServerError('Could not load the created SellerRegistration');
    }
    return created;
  } catch (err: any) {
    return new InternalServerError(`Error creating seller registration: ${err?.message ?? String(err)}`);
  }
}

    async create(
        ctx: RequestContext,
        input: CreateSellerRegistrationInput,
    ): Promise<SellerRegistration> {
        try {
            const repo = this.connection.getRepository(ctx, SellerRegistration);
            
            const { panPhoto, ...otherInputs } = input;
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

            const saved = await repo.save(entity);
            const created = await assertFound(this.findOne(ctx, saved.id, ['panPhoto']));
            return created;
        } catch (err) {
            throw new Error(
                'Error creating seller registration: ' + (err as Error).message,
            );
        }
    }

    async update(ctx: RequestContext, input: UpdateSellerRegistrationInput): Promise<SellerRegistration> {
        const { id, panPhoto, ...otherInputs } = input;
        
        const entity = await this.connection.getEntityOrThrow(ctx, SellerRegistration, id);
        
        // Patch simple fields
        const updatedEntity = patchEntity(entity, otherInputs);

        // Manually update the relation if provided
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
            try {
                const tempPassword = nanoid(8);
                console.log(`Password: ${tempPassword}`)
                const hashedPw = await this.passwordCipher.hash(tempPassword);

                const adminCtx = await this.ctxService.create({
                    apiType: "admin",
                    languageCode: LanguageCode.en,
                });

                const users = await this.connection.getRepository(adminCtx, User).find({
                    where: {
                        identifier: entity.email
                    },
                    relations: ["authenticationMethods"],
                });

                let user;
                let found = false;

                for (const userInstance of users) {
                    if (found) break; 

                    const admin = await this.administratorService.findOneByUserId(ctx, userInstance.id);
                    if (admin) {
                        user = userInstance;
                        found = true;
                    }
                }


                if (!user) {
                    throw new InternalServerError("Cannot create seller - invalid administrator");
                }

                const nativeAuthMethod = await user.getNativeAuthenticationMethod();
                if (!nativeAuthMethod) {
                    throw new InternalServerError("User does not have native authentication method");
                }

                // First verify current state
                const currentAuth = await this.connection
                    .getRepository(adminCtx, NativeAuthenticationMethod)
                    .findOne({
                        where: { id: nativeAuthMethod.id },
                        select: ["passwordHash"],
                    });


                // Update the password
                const result = await this.connection
                    .getRepository(adminCtx, NativeAuthenticationMethod)
                    .update({ id: nativeAuthMethod.id }, { passwordHash: hashedPw });


                // Verify the update worked
                const updatedAuth = await this.connection
                    .getRepository(adminCtx, NativeAuthenticationMethod)
                    .findOne({
                        where: { id: nativeAuthMethod.id },
                        select: ["passwordHash"],
                    });


                // Test the new password
                const passwordValid = await this.passwordCipher.check(tempPassword, updatedAuth?.passwordHash || '');

                if (!passwordValid) {
                    throw new InternalServerError("Password update verification failed");
                }

                this.eventBus.publish(
                    new SellerRegistrationVerifiedEvent(
                        adminCtx,
                        entity.email,
                        entity.businessName,
                        entity.email,
                        tempPassword,
                        `${process.env.SERVER_URL}admin`,
                    )
                );

                return {
                    message: 'Password Changed Successfully - Resending seller creation email',
                    success: true
                };

            } catch (error: any) {
                console.error("Password reset error:", error);
                return {
                    message: `Password reset failed: ${error.message}`,
                    success: false
                };
            }
        }
        try {
            entity.isVerified = true;
            await this.connection.getRepository(ctx, SellerRegistration).save(entity);
            return {
                message:
                    'Seller registration verified successfully - Seller creation email sent successfully',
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