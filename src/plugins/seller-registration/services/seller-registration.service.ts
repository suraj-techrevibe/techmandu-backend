import { Inject, Injectable } from '@nestjs/common';
import { DeletionResponse, DeletionResult } from '@vendure/common/lib/generated-types';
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
    RoleService

} from '@vendure/core';
import { SELLER_REGISTRATION_PLUGIN_OPTIONS, SellerPermissions } from '../constants';
import { SellerRegistration } from '../entities/seller-registration.entity';
import { PluginInitOptions } from '../types';
import { normalizeString } from "@vendure/common/lib/normalize-string";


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
        private adminstratorService: AdministratorService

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
                isVerified: false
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

    async verify(ctx: RequestContext, id: ID): Promise<{ message: string, success: boolean }> {
        const entity = await this.connection.getEntityOrThrow(ctx, SellerRegistration, id);
        if (entity.isVerified) {
            return {
                message: 'Resending seller creation email',
                success: true
            };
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
            // const channel = await this.createSellerChannelRoleAdmin(
            //     superAdminCtx,
            //     createChannelInput
            // );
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
        input: { shopName: string; seller: any }
    ) {
        const defaultChannel = await this.channelService.getDefaultChannel(ctx);
        const shopCode = normalizeString(input.shopName, "-");
        const seller = await this.sellerService.create(ctx, {
            name: input.shopName,
            // customFields: {
            //     connectedAccountId: Math.random().toString(30).substring(3),
            // },
        });

        const channel = await this.channelService.create(ctx, {
            code: shopCode,
            sellerId: seller.id,

            token: input.seller.domainName.toLowerCase(),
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
        const administrator = await this.administratorService.create(ctx, {
            firstName: input.seller.firstName,
            lastName: input.seller.lastName,
            emailAddress: input.seller.emailAddress,
            password: input.seller.password,
            roleIds: [],
        });

        const trialRole = await this.roleService.create(ctx, {
            code: `Role-${administrator.emailAddress}`,
            description: `Trial plan role for ${channel.code}`,
            permissions: [...SellerPermissions],
            channelIds: [],
        });

        if (!trialRole) {
            throw new InternalServerError("Trial role not found for demo servive");
        }
        await this.administratorService.assignRole(ctx, 1, trialRole.id);

        await this.roleService.assignRoleToChannel(ctx, trialRole.id, channel.id);

        const newAdminCtx = await this.getSuperAdminContext(ctx);
        await this.adminstratorService.assignRole(
            newAdminCtx,
            administrator.id,
            trialRole.id
        );
        // await this.administratorService.assignRole(ctx,1,1)
        // const globalSettingsConfig = (await this.globalSettings.getSettings(ctx))
        //     .customFields;

        // const limit = globalSettingsConfig.freeTrialDaysLimit;

        // const todayDate = new Date();

        // await this.channelService.update(ctx, {
        //     id: channel.id,
        //     customFields: {
        //         subscriptionTier: SubscriptionPackage.TRIAL,
        //         expiryDate: expiryDate,
        //         currentPlan: "DEMO",
        //     },
        // });
        // const updatedChannel = await this.channelService.findOne(
        //     newAdminCtx,
        //     channel.id
        // );

        // if (!updatedChannel) {
        //     throw new InternalServerError("Failed rendering updated channel");
        // }

        // await this.connection.getRepository(ctx, PurchaseHistory).save({
        //     channel: channel,
        //     shopDomain: input.seller.domainName,
        //     paymentMethod: "TRY_DEMO",
        //     paymentAmount: 0,
        //     initialTier: "NONE",
        //     finalTier: "__TRIAL__",
        //     expiresAt: expiryDate,
        //     initialPlan: "DEMO",
        //     finalPlan: "DEMO",
        //     phone: input.seller.phoneNumber,
        // });
        return updatedChannel;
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
