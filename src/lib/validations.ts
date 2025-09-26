import { z } from 'zod'

// Common validation patterns
const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/

// Reusable field schemas
export const commonSchemas = {
  email: z.string().email('Please enter a valid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(passwordRegex, 'Password must contain uppercase, lowercase, number, and special character'),
  confirmPassword: () => 
    z.string().min(1, 'Please confirm your password'),
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must not exceed 50 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Name can only contain letters and spaces'),
  phone: z.string()
    .regex(phoneRegex, 'Please enter a valid phone number')
    .optional(),
  required: (message = 'This field is required') => z.string().min(1, message),
  url: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  date: z.string().refine((date) => !isNaN(Date.parse(date)), 'Please enter a valid date'),
}

// Login form schema
export const loginSchema = z.object({
  email: commonSchemas.email,
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().default(false),
})

// Registration form schema
export const registrationSchema = z.object({
  firstName: commonSchemas.name,
  lastName: commonSchemas.name,
  email: commonSchemas.email,
  phone: commonSchemas.phone,
  password: commonSchemas.password,
  confirmPassword: commonSchemas.confirmPassword(),
  role: z.enum(['student', 'teacher', 'parent'], {
    message: 'Please select your role',
  }),
  dateOfBirth: commonSchemas.date.optional(),
  agreeToTerms: z.boolean().refine(val => val === true, {
    message: 'You must agree to the terms and conditions',
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

// Contact form schema
export const contactSchema = z.object({
  name: commonSchemas.name,
  email: commonSchemas.email,
  subject: z.string().min(5, 'Subject must be at least 5 characters').max(100),
  message: z.string().min(10, 'Message must be at least 10 characters').max(1000),
  phone: commonSchemas.phone,
  preferredContact: z.enum(['email', 'phone']).default('email'),
})

// Profile update schema
export const profileSchema = z.object({
  firstName: commonSchemas.name,
  lastName: commonSchemas.name,
  email: commonSchemas.email,
  phone: commonSchemas.phone,
  bio: z.string().max(500, 'Bio must not exceed 500 characters').optional(),
  website: commonSchemas.url,
  location: z.string().max(100).optional(),
  dateOfBirth: commonSchemas.date.optional(),
})

// Password change schema
export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: commonSchemas.password,
  confirmNewPassword: commonSchemas.confirmPassword(),
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: "New passwords don't match",
  path: ["confirmNewPassword"],
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: "New password must be different from current password",
  path: ["newPassword"],
})

// Search/Filter schema
export const searchSchema = z.object({
  query: z.string().min(1, 'Search query is required').max(100),
  category: z.string().optional(),
  sortBy: z.enum(['newest', 'oldest', 'popular', 'name']).default('newest'),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
})

// Type exports for strict typing
export type LoginFormData = z.infer<typeof loginSchema>
export type RegistrationFormData = z.infer<typeof registrationSchema>
export type ContactFormData = z.infer<typeof contactSchema>
export type ProfileFormData = z.infer<typeof profileSchema>
export type PasswordChangeFormData = z.infer<typeof passwordChangeSchema>
export type SearchFormData = z.infer<typeof searchSchema>

// Validation helper functions
export function validateForm<T>(schema: z.ZodSchema<T>, data: unknown) {
  const result = schema.safeParse(data)
  
  if (result.success) {
    return { success: true, data: result.data, errors: null }
  }
  
  const errors: Record<string, string> = {}
  result.error.issues.forEach((issue) => {
    const path = issue.path.join('.')
    errors[path] = issue.message
  })
  
  return { success: false, data: null, errors }
}

// Server-side validation helper
export async function validateServerAction<T>(
  schema: z.ZodSchema<T>, 
  formData: FormData
): Promise<{ success: true; data: T } | { success: false; errors: Record<string, string> }> {
  try {
    const data = Object.fromEntries(formData.entries())
    const result = await schema.safeParseAsync(data)
    
    if (result.success) {
      return { success: true, data: result.data }
    }
    
    const errors: Record<string, string> = {}
    result.error.issues.forEach((issue) => {
      const path = issue.path.join('.')
      errors[path] = issue.message
    })
    
    return { success: false, errors }
  } catch (error) {
    return { 
      success: false, 
      errors: { 
        _form: error instanceof Error ? error.message : 'Validation failed' 
      } 
    }
  }
}

// Real-time field validation
export function createFieldValidator<T extends Record<string, unknown>>(schema: z.ZodObject<z.ZodRawShape>) {
  return (fieldName: keyof T, value: unknown) => {
    try {
      // Validate single field by creating a partial validation
      const partialData = { [fieldName]: value } as Partial<T>
      const result = schema.partial().safeParse(partialData)
      
      if (result.success) {
        return null // No error
      }
      
      return result.error.issues[0]?.message || 'Invalid value'
    } catch {
      return null
    }
  }
}