import { Injectable, BadRequestException, UnauthorizedException, Inject, forwardRef } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService
    ) { }

    // --- Educator Logic ---

    async validateEducator(email: string, pass: string): Promise<any> {
        const user = await this.prisma.educator.findUnique({ where: { email } });
        if (!user || !user.password) return null;

        const isMatch = await bcrypt.compare(pass, user.password);
        if (isMatch) {
            const { password, ...result } = user;
            return result;
        }
        return null;
    }

    async validateGoogleEducator(details: { email: string, firstName: string, lastName: string, googleId: string, picture: string }) {
        let user = await this.prisma.educator.findUnique({ where: { googleId: details.googleId } });
        if (!user) {
            user = await this.prisma.educator.findUnique({ where: { email: details.email } });
            if (user) {
                user = await this.prisma.educator.update({
                    where: { id: user.id },
                    data: { googleId: details.googleId }
                });
            } else {
                user = await this.prisma.educator.create({
                    data: {
                        email: details.email,
                        name: `${details.firstName} ${details.lastName}`,
                        googleId: details.googleId,
                        role: 'EDUCATOR'
                    }
                });
            }
        }
        return user;
    }

    async registerEducator(userDto: any) {
        const existingUser = await this.prisma.educator.findUnique({ where: { email: userDto.email } });
        if (existingUser) throw new BadRequestException('User already exists');

        const hashedPassword = await bcrypt.hash(userDto.password, 10);
        const user = await this.prisma.educator.create({
            data: {
                ...userDto,
                password: hashedPassword,
                role: 'EDUCATOR'
            }
        });

        const { password, ...result } = user;
        return result;
    }

    // --- Student Logic (Quick Access) ---

    async loginStudent(name: string, email: string, phone: string) {
        let student = await this.prisma.student.findUnique({ where: { email } });

        const normalize = (str: string) => str?.replace(/\D/g, '') || '';
        const inputPhone = normalize(phone);

        if (student) {
            // Validate Phone
            const storedPhone = normalize(student.phone || '');
            if (storedPhone !== inputPhone) {
                console.log(`[AuthService] Phone mismatch for ${email}. Stored: ${storedPhone}, Input: ${inputPhone}`);
                throw new UnauthorizedException('Dados inválidos. Verifique se o telefone corresponde ao cadastro.');
            }
            // Update name/socialName if needed? Maybe not on login.
        } else {
            // Auto-register student? 
            // Usually students are added by educators. 
            // If we allow self-registration here, they are orphans (no class).
            // Let's allow it for "Public Assessments" flow or just create the record.
            student = await this.prisma.student.create({
                data: {
                    email,
                    name,
                    phone,
                    role: 'STUDENT'
                }
            });
        }

        const payload = { sub: student.id, email: student.email, role: 'STUDENT' };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: student.id,
                name: student.name,
                email: student.email,
                role: 'STUDENT'
            }
        };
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
    async getProfile(userId: string, role?: string) {
        if (role === 'STUDENT') {
            const student = await this.prisma.student.findUnique({ where: { id: userId } });
            if (!student) return null;
            return { ...student, role: 'STUDENT' };
        } else {
            // Default to Educator
            const educator = await this.prisma.educator.findUnique({ where: { id: userId } });
            if (!educator) return null;
            const { password, ...result } = educator;
            return { ...result, role: 'EDUCATOR' };
        }
    }
}
