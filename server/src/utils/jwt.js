import jwt from "jsonwebtoken";

const ALGORITHM = "HS256";

const getJwtConfig = () => {
  const { JWT_SECRET, JWT_ACCESS_TOKEN_EXPIRES_IN, JWT_ISSUER, JWT_AUDIENCE } =
    process.env;

  if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error(
      "JWT_SECRET must be configured with at least 32 characters",
    );
  }

  if (!JWT_ISSUER || !JWT_AUDIENCE) {
    throw new Error("JWT_ISSUER and JWT_AUDIENCE must be configured");
  }

  return {
    secret: JWT_SECRET,
    expiresIn: JWT_ACCESS_TOKEN_EXPIRES_IN || "15m",
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  };
};

export const signAccessToken = (userId) => {
  if (!userId) {
    throw new Error("User ID is required to sign an access token");
  }

  const config = getJwtConfig();

  return jwt.sign({}, config.secret, {
    algorithm: ALGORITHM,
    subject: userId.toString(),
    expiresIn: config.expiresIn,
    issuer: config.issuer,
    audience: config.audience,
  });
};

export const verifyAccessToken = (token) => {
  if (typeof token !== "string" || !token.trim()) {
    throw new Error("A valid access token is required");
  }

  const config = getJwtConfig();

  return jwt.verify(token, config.secret, {
    algorithms: [ALGORITHM],
    issuer: config.issuer,
    audience: config.audience,
  });
};
