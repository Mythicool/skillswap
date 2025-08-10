import { Controller, Get, Put, Post, Delete, Body, UseGuards, Request, Param } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('Users')
@Controller('users')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get current user profile' })
  async getProfile(@Request() req) {
    return this.usersService.findById(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  async getUserById(@Param('id') id: string) {
    return this.usersService.findById(id);
  }

  @Put('profile')
  @ApiOperation({ summary: 'Update user profile' })
  async updateProfile(@Request() req, @Body() updateData: UpdateUserDto) {
    return this.usersService.updateProfile(req.user.id, updateData);
  }

  @Post('skills')
  @ApiOperation({ summary: 'Add user skill' })
  async addSkill(@Request() req, @Body() skillData: any) {
    return this.usersService.addSkill(req.user.id, skillData);
  }

  @Put('skills/:skillId')
  @ApiOperation({ summary: 'Update user skill' })
  async updateSkill(@Param('skillId') skillId: string, @Request() req, @Body() skillData: any) {
    return this.usersService.updateSkill(skillId, req.user.id, skillData);
  }

  @Delete('skills/:skillId')
  @ApiOperation({ summary: 'Delete user skill' })
  async deleteSkill(@Param('skillId') skillId: string, @Request() req) {
    return this.usersService.deleteSkill(skillId, req.user.id);
  }
}
