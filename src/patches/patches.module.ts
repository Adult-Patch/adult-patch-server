import { Module } from '@nestjs/common';
import { PrismaModule } from '../database/prisma.module.js';
import { MembersModule } from '../members/members.module.js';
import { UsersModule } from '../users/users.module.js';
import { PatchesController } from './patches.controller.js';
import { PatchesService } from './patches.service.js';

@Module({
  imports: [PrismaModule, MembersModule, UsersModule],
  controllers: [PatchesController],
  providers: [PatchesService],
})
export class PatchesModule {}
