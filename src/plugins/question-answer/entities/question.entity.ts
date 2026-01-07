import {
  Customer,
  DeepPartial,
  Product,
  ProductVariant,
  VendureEntity,
} from "@vendure/core";
import { Column, Entity, ManyToOne } from "typeorm";

export class QuestionCustomFields {}

@Entity()
export class Question extends VendureEntity {
  constructor(input?: DeepPartial<Question>) {
    super(input);
  }

  @Column()
  question: string;

  @Column({ nullable: true, default: null })
  answer?: string;

  @ManyToOne(() => Product, { nullable: true })
  product?: Product;

  @ManyToOne(() => ProductVariant, { nullable: true })
  productVariant?: ProductVariant;

  @ManyToOne(() => Customer)
  askedBy: Customer;
}
