import { Injectable, BadRequestException, UnauthorizedException, Inject, forwardRef } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        @Inject(forwardRef(() => UsersService))
        private usersService: UsersService,
        private jwtService: JwtService
    ) { }

    async validateUser(email: string, pass: string): Promise<any> {
        console.log(`Validating user: ${email}`);
        const user: any = await this.usersService.findByEmail(email);
        if (!user) {
            console.log('User not found');
            return null;
        }
        if (!user.password) {
            console.log('User has no password (maybe Google auth?)');
            return null;
        }
        const isMatch = await bcrypt.compare(pass, user.password);
        console.log(`Password match: ${isMatch}`);
        if (isMatch) {
            const { password, ...result } = user;
            return result;
        }
        return null;
    }

    async validateGoogleUser(details: { email: string, firstName: string, lastName: string, googleId: string, picture: string }) {
        let user = await this.usersService.findOneByGoogleId(details.googleId);
        if (!user) {
            user = await this.usersService.findByEmail(details.email);
            if (user) {
                // Link googleId to existing user
                user = await this.usersService.update(user.id, { googleId: details.googleId });
            } else {
                // Create new user
                user = await this.usersService.create({
                    email: details.email,
                    name: `${details.firstName} ${details.lastName}`,
                    googleId: details.googleId,
                    role: 'EDUCATOR'
                    // picture: details.picture // Assuming User model doesn't have picture yet, ignore for now
                });
            }
        }
        return user;
    }

    async register(userDto: any) {
        // Check if user exists
        const existingUser = await this.usersService.findByEmail(userDto.email);
        if (existingUser) {
            throw new BadRequestException('User already exists');
        }

        const hashedPassword = await bcrypt.hash(userDto.password, 10);
        const user = await this.usersService.create({
            ...userDto,
            password: hashedPassword,
            role: 'EDUCATOR'
        });

        const { password, ...result } = user as any;
        return result;
    }

    async login(user: any) {
        const payload = { email: user.email, sub: user.id, role: user.role };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        };
    }

    async loginOrRegister(name: string, email: string, phone: string) {
        let user: any = await this.usersService.findByEmail(email);

        if (user) {
            const isMatch = await bcrypt.compare(phone, user.password || '');
            if (!isMatch) {
                // If the user was created via Google, they might not have a password.
                // If they try to "login" via this quick access form, we could either:
                // 1. Block them (force Google login) -> But user flow says "login sera email e numero".
                // 2. Allow if phone number matches record? -> Secure enough for this context?
                // Let's assume if password check fails, we deny.
                throw new UnauthorizedException('Credenciais inválidas. Verifique se o e-mail e celular estão corretos.');
            }
        } else {
            const hashedPassword = await bcrypt.hash(phone, 10);
            user = await this.usersService.create({
                email,
                name,
                phone,
                password: hashedPassword,
                role: 'STUDENT'
            });
        }

        const payload = { userId: user.id, email: user.email, role: user.role };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        };
    }
}
