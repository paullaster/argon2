import { transport } from "@brainspore/hypernexus";
import NextAuth, { type NextAuthOptions } from "next-auth";
import AzureAD from "next-auth/providers/azure-ad";
import CredentialsProvider from "next-auth/providers/credentials";
import { codeUnit } from "@/app/lib/api/http";

interface UserProfile {
  no: string;
  referenceNo: string;
  type: string;
  firstName: string;
  middleName: string;
  lastName: string;
  eMail: string;
  gender: string;
  title: string;
  dateOfBirth: string;
  countryRegionCode: string;
  city: string;
  postCode?: string;
  phoneNo?: string;
  passportIDNo?: string;
  citizenNonCitizen?: string;
  status?: string;
  activated?: boolean;
  [key: string]: any;
}

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    error?: string;
    needsProfileSetup?: boolean;
    user: {
      id?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      profile?: UserProfile | null;
    };
  }

  interface JWT {
    accessToken?: string;
    profile?: UserProfile | null;
    error?: string;
    needsProfileSetup?: boolean;
    apiError?: boolean;
  }
}

function isValidProfile(profile: any): profile is UserProfile {
  return (
    profile &&
    typeof profile.no === "string" &&
    typeof profile.type === "string" &&
    typeof profile.firstName === "string" &&
    typeof profile.lastName === "string" &&
    typeof profile.eMail === "string"
  );
}

const handler = NextAuth({
  providers: [
    AzureAD({
      clientId: process.env.AZURE_AD_CLIENT_ID!,
      clientSecret: process.env.AZURE_AD_CLIENT_SECRET!,
      tenantId: process.env.AZURE_AD_TENANT_ID!,
      authorization: {
        params: {
          scope: "openid profile email",
        },
      },
    }),
    CredentialsProvider({
      id: "email",
      name: 'Email',
      type: "credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "Your email address" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        console.log('Credentials', credentials);
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const res = await codeUnit('login', {
            data: {
              email: credentials.email,
              password: credentials.password,
            }
          });

          if (res.error || res.value === false) {
            return null;
          }

          console.log('Login value', res.value);

          // Ensure the response contains at least an email to identify the user
          return {
            id: res.value?.profileNo || credentials.email,
            email: res.value?.email || credentials.email,
            name: res.value?.email || credentials.email,
          };
        } catch (error) {
          console.error('Login error:', error);
          return null;
        }
      }
    })
  ],
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
    updateAge: 60 * 60, // 1 hour
  },
  pages: {
    signIn: '/auth/login',
  },
  callbacks: {
    async session({ session, token }) {
      console.log('token', token)
      console.log('session', session)
      const profile = token.profile;

      session.user.profile = isValidProfile(profile) ? profile : null;
      session.needsProfileSetup = Boolean(token.needsProfileSetup);

      if (typeof token.accessToken === 'string') {
        session.accessToken = token.accessToken;
      }

      if (typeof token.error === "string") {
        session.error = token.error;
      }

      return session;
    },
    async jwt({ token, account, profile, user }) {
      console.log('token', token)
      console.log('user', user)
      console.log('profile', profile)
      console.log('account', account)
      if (account && (account.type === "oauth" || account.type === "credentials")) {
        token.accessToken = account.access_token;

        const authProfile = profile as {
          email?: string;
          preferred_username?: string;
        };

        const email = (
          authProfile?.email?.toLowerCase() ||
          authProfile?.preferred_username?.toLowerCase() ||
          user?.email?.toLowerCase() ||
          ""
        );

        if (!email) {
          token.error = "No email found in profile";
          token.apiError = true;
          return token;
        }

        try {
          const rawResponse = await transport.get(
            "/api/kinetics/enigma/v1.0/userProfiles",
            {
              $filter: `eMail eq '${email}'`,
              company: process.env.BC_COMPANY_NAME,
            }
          );

          const response = rawResponse as { value: any[] };
          if (response.value && response.value.length > 0) {
            const userProfile = response.value[0];
            userProfile.no = userProfile.referenceNo;

            if (isValidProfile(userProfile)) {
              token.profile = userProfile;
              token.needsProfileSetup = false;
              token.apiError = false;
            } else {
              token.profile = null;
              token.needsProfileSetup = true;
              token.apiError = false;
            }
          } else {
            token.profile = null;
            token.needsProfileSetup = true;
            token.apiError = false;
          }
        } catch (error: any) {
          console.error("❌ Error fetching user profile:", {
            message: error?.message,
            stack: error?.stack,
            response: error?.response?.data,
          });
          token.error = "Failed to fetch user profile. Please try again later.";
          token.apiError = true;
          token.profile = null;
          token.needsProfileSetup = false;
        }
      }

      return token;
    },
  },
  debug: process.env.NODE_ENV === 'development',
} satisfies NextAuthOptions);

export { handler as GET, handler as POST };