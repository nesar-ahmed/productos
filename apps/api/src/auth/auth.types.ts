export interface AuthenticatedUser {
  userId: string;
  email: string;
  companyId: string;
  company: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface JwtPayload {
  sub: string;
  email: string;
  companyId: string;
}
