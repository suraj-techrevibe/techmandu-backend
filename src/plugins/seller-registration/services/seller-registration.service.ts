import { Inject, Injectable } from '@nestjs/common';
import { DeletionResponse, DeletionResult, LanguageCode } from '@vendure/common/lib/generated-types';
import { ID, PaginatedList } from '@vendure/common/lib/shared-types';
import {
    Administrator,
    ChannelService,
    ConfigService,
    InternalServerError,
    ListQueryBuilder,
    ListQueryOptions,
    RelationPaths,
    RequestContext,
    RequestContextService,
    SellerService,
    TransactionalConnection,
    User,
    assertFound,
    patchEntity,
    CurrencyCode,
    isGraphQlErrorResult,
    AdministratorService,
    RoleService,
    Channel,
    EventBus,
    PasswordCipher,
    NativeAuthenticationMethod

} from '@vendure/core';
import { SELLER_REGISTRATION_PLUGIN_OPTIONS, SellerPermissions } from '../constants';
import { SellerRegistration } from '../entities/seller-registration.entity';
import { PluginInitOptions } from '../types';
import { normalizeString } from "@vendure/common/lib/normalize-string";
import { nanoid } from 'nanoid';
import { SellerRegistrationVerifiedEvent } from '../events/seller-registration-verified.event';
import { exit } from 'process';

// These can be replaced by generated types if you set up code generation
interface CreateSellerRegistrationInput {
    panNo: string;
    businessName: string;
    businessRegistrationNo: string;
    address: string;
    ownerName: string;
    phone: string;
    email: string;
    isVerified?: boolean;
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

type CreateSellerRegistrationResult =
    | SellerRegistration
    | InternalServerError;

@Injectable()
export class SellerRegistrationService {
    constructor(
        private connection: TransactionalConnection,
        private listQueryBuilder: ListQueryBuilder,
        @Inject(SELLER_REGISTRATION_PLUGIN_OPTIONS) private options: PluginInitOptions,
        private requestContextService: RequestContextService,
        private configService: ConfigService,
        private channelService: ChannelService,
        private sellerService: SellerService,
        private administratorService: AdministratorService,
        private roleService: RoleService,
        private adminstratorService: AdministratorService,
        private eventBus: EventBus,
        private passwordCipher: PasswordCipher,
        private ctxService: RequestContextService,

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
    ): Promise<CreateSellerRegistrationResult> {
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

    async verify(ctx: RequestContext, id: ID): Promise<{ message: string, success: boolean }> {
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

            const superAdminCtx = await this.getSuperAdminContext(ctx);
            const existingAdmin = await this.connection
                .getRepository(superAdminCtx, Administrator)
                .findOne({
                    where: { emailAddress: entity.email },
                });

            if (existingAdmin) {
                throw new InternalServerError("Cannot create seller - This email address already exists ");
            }
            const channel = await this.createSellerChannelRoleAdmin(
                superAdminCtx,
                entity
            );

            return {
                message: 'Seller registration verified successfully - Seller creation email sent successfully',
                success: true
            };
        } catch (e: any) {
            return {
                message: e.toString(),
                success: false
            };
        }
    }

    private async createSellerChannelRoleAdmin(
        ctx: RequestContext,
        entity: SellerRegistration
    ) {
        const defaultChannel = await this.channelService.getDefaultChannel(ctx);
        const shopCode = normalizeString(entity.businessName, "-");
        const seller = await this.sellerService.create(ctx, {
            name: entity.businessName,
        });
        let tempToken: string = '';
        let channelExists = true;

        while (channelExists) {
            tempToken = nanoid(8);

            const channel = await this.connection.getRepository(ctx, Channel).findOne({
                where: { token: tempToken },
            });
            channelExists = !!channel;
        }

        const channel = await this.channelService.create(ctx, {
            code: shopCode,
            sellerId: seller.id,

            token: tempToken,
            currencyCode: defaultChannel.defaultCurrencyCode,
            defaultLanguageCode: defaultChannel.defaultLanguageCode,
            defaultCurrencyCode: CurrencyCode.NPR,

            pricesIncludeTax: defaultChannel.pricesIncludeTax,
            defaultShippingZoneId: defaultChannel.defaultShippingZone.id,
            defaultTaxZoneId: defaultChannel.defaultTaxZone.id,

            customFields: {
                // email: input.seller.emailAddress,
                // phoneNumber: input.seller.phoneNumber,

                // firstName: input.seller.firstName,
                // lastName: input.seller.lastName,
                // ShopName: input.seller.phone,
            },
        });

        if (isGraphQlErrorResult(channel)) {
            throw new InternalServerError(channel.message);
        }
        const tempPassword = nanoid(8);
        const parts = entity.ownerName.trim().split(/\s+/);

        let firstName = "";
        let middleName = "";
        let lastName = "";

        if (parts.length === 1) {
            firstName = parts[0];
        } else if (parts.length === 2) {
            [firstName, lastName] = parts;
        } else if (parts.length > 2) {
            firstName = parts[0];
            lastName = parts[parts.length - 1];
            middleName = parts.slice(1, -1).join(" "); // everything in between
        }
        const administrator = await this.administratorService.create(ctx, {
            firstName,
            lastName,
            emailAddress: entity.email,
            password: tempPassword,
            roleIds: [],
        });

        const trialRole = await this.roleService.create(ctx, {
            code: `Role-${administrator.emailAddress}`,
            description: `Role for ${channel.code}`,
            permissions: [...SellerPermissions],
            channelIds: [],
        });

        if (!trialRole) {
            throw new InternalServerError("Error creating role for admin");
        }
        await this.administratorService.assignRole(ctx, 1, trialRole.id);

        await this.roleService.assignRoleToChannel(ctx, trialRole.id, channel.id);

        const newAdminCtx = await this.getSuperAdminContext(ctx);
        await this.adminstratorService.assignRole(
            newAdminCtx,
            administrator.id,
            trialRole.id
        );
        this.eventBus.publish(
            new SellerRegistrationVerifiedEvent(
                ctx,
                entity.email,
                entity.businessName,
                entity.email,
                tempPassword,
                `${process.env.SERVER_URL}admin`,
            )
        );
        return channel;
    }


    private async getSuperAdminContext(
        ctx: RequestContext
    ): Promise<RequestContext> {
        const { superadminCredentials } = this.configService.authOptions;
        const superAdminUser = await this.connection
            .getRepository(ctx, User)
            .findOne({
                where: {
                    identifier: superadminCredentials.identifier,
                },
                relations: ["roles", "roles.channels"],
            });
        if (!superAdminUser) {
            throw new InternalServerError("Super admin not found");
        }

        // Ensure all roles have proper channels arrays
        if (superAdminUser.roles) {
            for (const role of superAdminUser.roles) {
                if (!role.channels) {
                    role.channels = [];
                }
            }
        }
        return this.requestContextService.create({
            apiType: "shop",
            user: superAdminUser,
        });
    }
}
