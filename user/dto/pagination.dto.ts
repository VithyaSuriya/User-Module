import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsPositive } from 'class-validator';

export class PaginationDTO {
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  @IsPositive()
  page: number;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  @IsPositive()
  limit: number;
}
