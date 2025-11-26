export interface PluginInitOptions {}

declare module '@vendure/core/dist/entity/custom-entity-fields' {
    interface CustomProductFields {
        sellerBusinessName?: string;
        sellerName?: string;
    }

    interface CustomChannelFields {
        sellerBusinessName?: string;
        sellerName?: string;
    }
}