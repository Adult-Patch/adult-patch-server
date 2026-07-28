import Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'test', 'production')
    .default('development'),
  PORT: Joi.number().port().default(3000),
  DATABASE_URL: Joi.string().required().default('file:./dev.db'),
  CORS_ORIGINS: Joi.string()
    .required()
    .default(
      'http://localhost:5173,http://localhost,https://localhost,capacitor://localhost',
    ),
});
