import Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'test', 'production')
    .default('development'),
  PORT: Joi.number().port().default(3001),
  DATABASE_URL: Joi.string().required().default('file:./dev.db'),
  DEV_MEMBER_ID: Joi.string()
    .uuid({ version: 'uuidv4' })
    .required()
    .description('JWT 인증 도입 전 로컬 개발에서만 사용하는 회원 UUID'),
  CORS_ORIGINS: Joi.string()
    .required()
    .default(
      'http://localhost:5173,http://localhost,https://localhost,capacitor://localhost',
    ),
});
