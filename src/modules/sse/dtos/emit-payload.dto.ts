import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class EmitToUserPayload {
  @ApiProperty()
  @IsNotEmpty({ message: 'Email is required' })
  email: string;
  @ApiProperty()
  @IsNotEmpty({ message: 'Company Id is required' })
  companyId: string;
  @ApiProperty()
  @IsNotEmpty({ message: 'Payload is required' })
  payload: any;
  @ApiProperty()
  @IsString({ message: 'Event must be a string' })
  @IsNotEmpty({ message: 'Event is required' })
  event: string;
}

export class EmitToCompanyUsersPayload {
  @ApiProperty()
  @IsNotEmpty({ message: 'Company Id is required' })
  companyId: string;
  @ApiProperty()
  @IsNotEmpty({ message: 'Payload is required' })
  payload: any;
  @ApiProperty()
  @IsNotEmpty({ message: 'Event is required' })
  @IsString({ message: 'Event must be a string' })
  event: string;
}
