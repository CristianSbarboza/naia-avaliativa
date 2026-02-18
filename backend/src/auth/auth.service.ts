import { Injectable, BadRequestException, UnauthorizedException, Inject, forwardRef } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { Educator } from './entities/educator.entity';
import { Student } from './entities/student.entity';

@Injectable()
@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService
    ) { }

    // --- Educator Logic ---

    async validateEducator(email: string, pass: string): Promise<Omit<Educator, 'password'> | null> {
        const user = await this.prisma.educator.findUnique({ where: { email } });
        if (!user || !user.password) return null;

        const isMatch = await bcrypt.compare(pass, user.password);
        if (isMatch) {
            const { password, ...result } = user;
            return result;
        }
        return null;
    }

    async validateGoogleEducator(details: { email: string, firstName: string, lastName: string, googleId: string, picture: string }): Promise<Educator> {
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

    async registerEducator(userDto: any): Promise<Omit<Educator, 'password'>> {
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

    async loginStudent(name: string, email: string, passwordOrPhone: string) {
        let student = await this.prisma.student.findUnique({ where: { email } });

        // Helper to normalize phone numbers (remove non-digits)
        const normalize = (str: string) => str?.replace(/\D/g, '') || '';
        const inputCredential = passwordOrPhone; // In legacy flow this is phone, in new flow this is password (which is phone)

        if (student) {
            if (student.password) {
                // New Flow: Check Password
                const isMatch = await bcrypt.compare(inputCredential, student.password);
                if (!isMatch) {
                    // Check if it's the raw phone (maybe migration didn't happen or specific case?)
                    // If input matches phone exactly (legacy check fallback? No, secure by default)
                    throw new UnauthorizedException('Credenciais inválidas.');
                }
            } else {
                // Migration Flow: User has no password yet. Check if input matches stored phone.
                const storedPhone = normalize(student.phone || '');
                const inputPhone = normalize(inputCredential);

                if (storedPhone && storedPhone === inputPhone) {
                    // Match! Hash it and save as password
                    const hashedPassword = await bcrypt.hash(inputCredential, 10);
                    await this.prisma.student.update({
                        where: { id: student.id },
                        data: { password: hashedPassword }
                    });
                } else {
                    throw new UnauthorizedException('Credenciais inválidas. Verifique se o telefone corresponde ao cadastro.');
                }
            }
        } else {
            // Registration Flow (e.g. via Assessment Entry)
            // Save the phone/password as hashed password
            const hashedPassword = await bcrypt.hash(inputCredential, 10);

            student = await this.prisma.student.create({
                data: {
                    email,
                    name,
                    phone: inputCredential, // Store raw input as phone for record? Or assume it's phone?
                    password: hashedPassword,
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
                role: 'STUDENT',
                mustChangePassword: student.mustChangePassword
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
    async getProfile(userId: string, role?: string): Promise<Educator | Student | null> {
        if (role === 'STUDENT') {
            const student = await this.prisma.student.findUnique({ where: { id: userId } });
            if (!student) return null;
            return student as Student; // Helper cast since simple Entity matches Prisma type
        } else {
            // Default to Educator
            const educator = await this.prisma.educator.findUnique({ where: { id: userId } });
            if (!educator) return null;
            const { password, ...result } = educator;
            return result as any as Educator; // Return educator object (omitting password handled in logic but type might expect full object depending on usage, but usually we return partial for profile. Let's cast to Educator for now, assuming Controller handles filtering or DTO)
            // Actually, getProfile returning Educator means it SHOULD have properties of Educator. 
            // result is Omit<Educator, 'password'>.
            // If Promise<Educator> requires 'password' property (optional?), then it works. 
            // In Entity, password is optional 'password?: string | null'. So Omit is fine if we allow undefined.
        }
    }
    async updateProfile(userId: string, data: { title?: string, name?: string, password?: string, socialName?: string, role?: string }) {
        // Determine if user is Student or Educator based on role passed or try both (not ideal)
        // Better: require role to be known. We have it in JWT payload usually.
        // For now, let's assume we can try to find in Student first if we don't have role, or use the role if passed.
        // Actually, getProfile uses role. updateProfile should too.

        let role = data.role;
        if (!role) {
            // Fallback or Error? Controller should pass it from Req.user
            // Let's assume we just try to update Educator if no role, for backward compat, OR check ID.
            // But IDs are UUIDs, could collide? No, but distinct tables.
            // Let's rely on Controller passing the role from the JWT.
        }

        if (role === 'STUDENT') {
            const student = await this.prisma.student.findUnique({ where: { id: userId } });
            if (!student) throw new UnauthorizedException('Student not found');

            const updateData: any = {};
            if (data.name) updateData.name = data.name;
            if (data.socialName !== undefined) updateData.socialName = data.socialName;
            if (data.password) {
                updateData.password = await bcrypt.hash(data.password, 10);
            }

            const updated = await this.prisma.student.update({
                where: { id: userId },
                data: updateData
            });
            return updated;
        } else {
            // Educator logic
            const educator = await this.prisma.educator.findUnique({ where: { id: userId } });
            if (!educator) throw new UnauthorizedException('User not found');

            const updateData: any = {};
            if (data.title !== undefined) updateData.title = data.title;
            if (data.name) updateData.name = data.name;
            if (data.password) {
                updateData.password = await bcrypt.hash(data.password, 10);
            }

            const updated = await this.prisma.educator.update({
                where: { id: userId },
                data: updateData
            });

            const { password, ...result } = updated;
            return result;
        }
    }

    async changeStudentPassword(userId: string, newPass: string) {
        const student = await this.prisma.student.findUnique({ where: { id: userId } });
        if (!student) throw new UnauthorizedException('Student not found');

        const hashedPassword = await bcrypt.hash(newPass, 10);

        await this.prisma.student.update({
            where: { id: userId },
            data: {
                password: hashedPassword,
                mustChangePassword: false
            }
        });

        return { message: 'Password updated successfully' };
    }
}
