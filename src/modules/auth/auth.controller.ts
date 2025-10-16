import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

/**
 * 认证控制器
 * 
 * 处理认证相关的HTTP请求
 */
@ApiTags('认证管理')
@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * 用户登录接口
   * 
   * POST /auth/login
   */
  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '用户登录' })
  @ApiResponse({
    status: 200,
    description: '登录成功',
    type: LoginResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: '用户名或密码错误',
  })
  async login(@Body() loginDto: LoginDto): Promise<LoginResponseDto> {
    return this.authService.login(loginDto);
  }

  /**
   * 获取登录用户信息接口
   * 
   * GET /koi/sysLoginUser/getLoginUserInfo
   */
  @Get('koi/sysLoginUser/getLoginUserInfo')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取登录用户信息' })
  @ApiResponse({
    status: 200,
    description: '获取成功',
  })
  @ApiResponse({
    status: 401,
    description: '未授权',
  })
  async getLoginUserInfo(@Req() req) {
    const userId = req.user.userId;
    return this.authService.getLoginUserInfo(userId);
  }

  /**
   * 测试接口 - 验证JWT认证
   * 
   * GET /auth/profile
   */
  @Get('auth/profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户资料(测试接口)' })
  getProfile(@Req() req) {
    return {
      message: 'JWT认证成功',
      user: req.user,
    };
  }
}
