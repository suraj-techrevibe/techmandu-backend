import path from "path";
import * as dotenv from "dotenv";
dotenv.config({ path: path.join(__dirname, "../.env") });

import { INestApplicationContext } from "@nestjs/common";
import {
  bootstrapWorker,
  ChannelService,
  ConfigService,
  DefaultJobQueuePlugin,
  RequestContext,
  RequestContextService,
  RoleService,
  Seller,
  TransactionalConnection,
  User,
  ZoneService,
} from "@vendure/core";
import { populate } from "@vendure/core/cli";
import { config } from "../src/vendure-config";
import { initialData } from "./initial";
import { SearchIndexService } from "@vendure/core/dist/plugin/default-search-plugin/indexer/search-index.service";

const populateConfig = {
  ...config,
  plugins: (config.plugins || []).filter(
    (plugin) => plugin !== DefaultJobQueuePlugin,
  ),
};

if (require.main === module) {
  (async () => {
    // await clearAllTables(populateConfig, true);
    // process.exit(0);

    try {
      await populateServer();
      console.log(
        `[${new Date().toISOString()}] Vendure server populated successfully.`,
      );
      process.exit(0);
    } catch (error) {
      console.error(
        `[${new Date().toISOString()}] Error during server population:`,
        error,
      );
      process.exit(1);
    }
  })();
}

async function populateServer() {
  const { app } = await bootstrapWorker({
    ...config,
    importExportOptions: {
      importAssetsDir: path.join(__dirname, "./data/assets"),
    },
    dbConnectionOptions: { ...config.dbConnectionOptions, synchronize: true },
  });
  const ctx = await getSuperadminContext(app);
  console.log(
    `[${new Date().toISOString()}] Populating Vendure server with initial data...`,
  );

  await populate(
    () => Promise.resolve(app),
    initialData,
    path.join(__dirname, "./products.csv"),
  );
  console.log(
    `[${new Date().toISOString()}] Initial data with products populated successfully.`,
  );

  console.log(`[${new Date().toISOString()}] Populating channels...`);
  await populateChannels(app, ctx);

  console.log(`[${new Date().toISOString()}] Rebuilding search index...`);
  const searchIndexService = app.get(SearchIndexService);
  await searchIndexService.reindex(ctx);
}

export async function getSuperadminContext(
  app: INestApplicationContext,
): Promise<RequestContext> {
  const { superadminCredentials } = app.get(ConfigService).authOptions;
  const channelService = app.get(ChannelService);
  const defaultChannel = await channelService.getDefaultChannel();

  const superAdminUser = await app
    .get(TransactionalConnection)
    .rawConnection.getRepository(User)
    .findOneOrFail({ where: { identifier: superadminCredentials.identifier } });
  return app.get(RequestContextService).create({
    apiType: "admin",
    user: superAdminUser,
    channelOrToken: defaultChannel.token,
  });
}

async function populateChannels(
  app: INestApplicationContext,
  ctx: RequestContext,
) {
  const channelService = app.get(ChannelService);
  const connection = app.get(TransactionalConnection);
  const roleService = app.get(RoleService);
  const zoneService = app.get(ZoneService);

  const superAdminRole = await roleService.getSuperAdminRole(ctx);
  const defaultSeller = await connection.rawConnection
    .getRepository(Seller)
    .findOne({
      select: ["id"],
      where: { name: "Default Seller" },
    });
  if (!defaultSeller) {
    throw new Error(
      "Default Seller not found. Please create a seller before running this script.",
    );
  }
  const asiaZone = await zoneService.findAll(ctx, {
    filter: { name: { eq: "Asia" } },
  });
  if (asiaZone.items.length === 0) {
    throw new Error(
      "Asia zone not found. Please create the Asia zone before running this script.",
    );
  }
}
