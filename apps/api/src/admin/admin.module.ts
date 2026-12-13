import { Module } from "@nestjs/common";

import { AdminController } from "./admin.controller";
import { AuthService } from "./auth.service";

@Module({
  controllers: [AdminController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AdminModule {}
