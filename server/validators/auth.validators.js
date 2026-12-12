const {z} = require('zod')

const passwordSchema = z.string().min(8).max(128).refine(
  (value) => Buffer.byteLength(value, 'utf8') <= 72,
  'Password must be 72 bytes or fewer.',
)

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: passwordSchema,
}).strict()

const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(128).refine(
    (value) => Buffer.byteLength(value, 'utf8') <= 72,
    'Password must be 72 bytes or fewer.',
  ),
}).strict()

const googleLoginSchema = z.object({
  credential: z.string().min(20).max(10000),
}).strict()

const firebaseSessionSchema = z.object({
  idToken: z.string().min(20).max(10000),
  name: z.string().trim().min(2).max(80).optional(),
}).strict()

module.exports = {registerSchema, loginSchema, googleLoginSchema, firebaseSessionSchema, passwordSchema}
