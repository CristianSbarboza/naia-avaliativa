import { Controller, Get, Post, Body, Req, Res, UseGuards, UnauthorizedException } from '@nestjs/common';
import { CreateEducatorDto } from './dto/create-educator.dto';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Get('google')
    @UseGuards(AuthGuard('google'))
    async googleAuth(@Req() req) { }

    @Get('google/callback')
    @UseGuards(AuthGuard('google'))
    async googleAuthRedirect(@Req() req, @Res() res) {
        const { access_token } = await this.authService.login(req.user);
        return res.redirect(`http://localhost:3000/auth/google/callback?token=${access_token}`);
    }

    @Post('register')
    async register(@Body() createUserDto: CreateEducatorDto) {
        return this.authService.registerEducator(createUserDto);
    }

    @Post('login')
    async login(@Body() req) {
        // Renamed Logic: Default login is for Educators
        const user = await this.authService.validateEducator(req.email, req.password);
        if (!user) {
            throw new UnauthorizedException();
        }
        return this.authService.login(user);
    }

    @Post('login-student')
    async loginStudent(@Body() req: { name: string, email: string, phone: string }) {
        return this.authService.loginStudent(req.name, req.email, req.phone);
    }

    @Get('me')
    @UseGuards(AuthGuard('jwt'))
    async getProfile(@Req() req) {
        const user = await this.authService.getProfile(req.user.userId, req.user.role);
        if (!user) {
            throw new UnauthorizedException('User not found');
        }
        return user;
    }
}
