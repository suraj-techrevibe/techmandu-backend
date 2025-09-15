import { RequestContext, VendureEvent } from '@vendure/core';

export class PageCreationEvent extends VendureEvent {
  constructor(
    public ctx: RequestContext,
  ) {
    super();
  }
}