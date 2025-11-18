import { Controller, Post, Body, Res } from '@nestjs/common';
import { Ctx, RequestContext, ID, Allow, Permission } from '@vendure/core';
import { SellerRegistrationService } from '../../services/seller-registration.service';
import { Response } from 'express';

class SellerRegistrationDto {
    panNo: string;
    businessName: string;
    businessRegistrationNo: string;
    address: string;
    ownerName: string;
    phone: string;
    email: string;
    panPhotoId: ID; 
}

@Controller('seller-registration')
export class SellerRegistrationShopController {
    constructor(private sellerRegistrationService: SellerRegistrationService) {}

    @Post('register')
    @Allow(Permission.Owner) 
    async create(
        @Ctx() ctx: RequestContext,
        @Body() input: SellerRegistrationDto,
        @Res() res: Response,
    ) {
        try {
            const result = await this.sellerRegistrationService.create(ctx, {
                ...input,
                panPhoto: { id: input.panPhotoId },
            });
            return res.status(201).json(result);
        } catch (error: any) {
            return res.status(400).json({
                message: error.message || 'Error creating seller registration',
            });
        }
    }
}