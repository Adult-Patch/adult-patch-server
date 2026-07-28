import { Module } from '@nestjs/common';
import { CurrentMemberService } from './current-member.service.js';

@Module({
  providers: [CurrentMemberService],
  exports: [CurrentMemberService],
})
export class MembersModule {}
