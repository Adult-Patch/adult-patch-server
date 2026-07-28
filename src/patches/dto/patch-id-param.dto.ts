import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString } from 'class-validator';
import { PATCH_IDS, type PatchId } from '../constants/patch-ids.js';

export class PatchIdParamDto {
  @ApiProperty({
    enum: PATCH_IDS,
    example: 'laundry-basics',
    description: '서버가 지원하는 패치 ID',
  })
  @IsString()
  @IsIn(PATCH_IDS, { message: '지원하지 않는 패치입니다.' })
  patchId: PatchId;
}
