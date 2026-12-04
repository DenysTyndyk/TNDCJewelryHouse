import type { Locale } from './catalog';

export type Role = 'User' | 'Manager' | 'Admin';
export type Consents = { analytics: boolean; marketing: boolean };

export type User = {
  id: number;
  email: string;
  role: Role;
  status: string;
  preferred_language: Locale;
  consent_analytics: boolean;
  consent_marketing: boolean;
  consent_updated_at: string | null; // null = the account never decided on tracking
  show_home_for_you: boolean;
  show_home_recent: boolean;
  show_home_popular: boolean;
};

export type HomeSections = Partial<Pick<User, 'show_home_for_you' | 'show_home_recent' | 'show_home_popular'>>;

export type AuthResult = { error: string | null };

export type AuthContextValue = {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (
    email: string,
    password: string,
    firstName?: string,
    lastName?: string,
    phoneNumber?: string
  ) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  changeLanguage: (lang: Locale) => void;
  setHomeSections: (sections: HomeSections) => Promise<void>;
  setAnalyticsConsent: (granted: boolean) => Promise<void>;
  setConsents: (consents: Consents) => Promise<void>;
};
