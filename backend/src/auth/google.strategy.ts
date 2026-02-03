import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback, Profile } from 'passport-google-oauth20';
import { Injectable } from '@nestjs/common';

import { AuthService } from './auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor(private authService: AuthService) {
        super({
            clientID: process.env.GOOGLE_CLIENT_ID || 'mock_client_id',
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'mock_client_secret',
            callbackURL: 'http://localhost:3001/auth/google/callback',
            scope: ['email', 'profile'],
        });
    }

    async validate(
        accessToken: string,
        refreshToken: string,
        profile: Profile,
        done: VerifyCallback,
    ): Promise<any> {
        const { name, emails, photos } = profile;
        const email = emails && emails[0] ? emails[0].value : null;
        if (!email) {
            // Should probably fail if no email, but logic handles it?
            // Auth service expects string.
            throw new Error("No email found from Google");
        }

        const user = await this.authService.validateGoogleEducator({
            email: email,
            firstName: name ? name.givenName : '',
            lastName: name ? name.familyName : '',
            picture: photos && photos[0] ? photos[0].value : '',
            googleId: profile.id
        });
        done(null, user);
    }
}
