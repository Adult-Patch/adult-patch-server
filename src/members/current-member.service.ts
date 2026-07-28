import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Member } from '../generated/prisma/client.js';
import { PrismaService } from '../database/prisma.service.js';

/**
 * JWT 인증을 도입하기 전 로컬 개발에서만 현재 회원을 제공한다.
 * 인증이 구현되면 요청의 인증 컨텍스트를 사용하는 구현으로 교체해야 한다.
 */
@Injectable()
export class CurrentMemberService {
  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async getCurrentMember(): Promise<Member> {
    const memberId = this.configService.getOrThrow<string>('DEV_MEMBER_ID');

    return this.prisma.member.upsert({
      where: { id: memberId },
      create: { id: memberId },
      update: {},
    });
  }
}
