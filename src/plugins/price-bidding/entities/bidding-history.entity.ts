import {
    DeepPartial,
    HasCustomFields,
    VendureEntity
} from '@vendure/core';
import { Column, Entity } from 'typeorm';

@Entity()
export class BiddingHistory extends VendureEntity {
    constructor(input?: DeepPartial<BiddingHistory>) {
        super(input);
    }

    @Column()
    variantId: number;

    @Column('float')
    initialPrice: number;

    @Column('float')
    finalPrice: number;

    @Column({ default: false })
    isVerified: boolean;
}
