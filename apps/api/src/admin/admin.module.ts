import { Module } from "@nestjs/common";

import { AdminController } from "./admin.controller";
import { AdminResourcesController } from "./admin-resources.controller";
import { AuthService } from "./auth.service";

@Module({
  controllers: [AdminController, AdminResourcesController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AdminModule {}
