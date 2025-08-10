import { IsString, IsInt, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTransactionDto {
  @ApiProperty()
  @IsString()
  receiverId: string;

  @ApiProperty()
  @IsString()
  offerId: string;

  @ApiProperty({ default: 0 })
  @IsInt()
  @Min(0)
  @Max(1000)
  creditsAmount: number;
}
