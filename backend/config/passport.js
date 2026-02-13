import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../models/User.js";

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/api/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const user = await User.findOneAndUpdate(
          { email: profile.emails[0].value },
          {
            name: profile.displayName,
            googleId: profile.id,
          },
          { upsert: true, new: true }
        );

        done(null, user);
      } catch (err) {
        done(err, null);
      }
    }
  )
);
