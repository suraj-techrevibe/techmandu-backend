import { Controller, Post, Body, Res, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Ctx, RequestContext, AssetService, ID } from '@vendure/core';
import { SellerRegistrationService } from '../../services/seller-registration.service';
import { Response } from 'express';
import { Readable } from 'stream'; 

@Controller('seller-registration')
export class SellerRegistrationShopController {
    constructor(
        private sellerRegistrationService: SellerRegistrationService,
        private assetService: AssetService,
    ) {}

    @Post('register')
    @UseInterceptors(FileInterceptor('file')) 
    async create(
        @Ctx() ctx: RequestContext,
        @Body() body: any, 
        @UploadedFile() file: any,
        @Res() res: Response,
    ) {
        try {
            let panPhotoId: ID | undefined;
            if (file) {
                const fileStream = {
                    createReadStream: () => {
                        const readable = new Readable();
                        readable.push(file.buffer);
                        readable.push(null);
                        return readable;
                    },
                    filename: file.originalname,
                    mimetype: file.mimetype,
                };

                const asset = await this.assetService.create(ctx, { file: fileStream as any }); 
                
                if ((asset as any).id) {
                    panPhotoId = (asset as any).id;
                } else {
                     throw new Error('Failed to save PAN photo asset.');
                }
            }
            const input = {
                businessName: body.businessName,
                panNo: body.panNo,
                businessRegistrationNo: body.businessRegistrationNo,
                address: body.address,
                ownerName: body.ownerName,
                phone: body.phone,
                email: body.email,
                panPhoto: panPhotoId ? { id: panPhotoId } : undefined, 
            };
            const result = await this.sellerRegistrationService.create(ctx, input as any);
            
            return res.status(201).json(result);

        } catch (error: any) {
            console.error('Seller Registration REST Error:', error);
            return res.status(400).json({
                message: error.message || 'Error creating seller registration',
            });
        }
    }
}