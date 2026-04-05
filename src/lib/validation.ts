import { z } from 'zod';

/** Sanitize a plain-text string: trim, collapse whitespace, strip HTML tags */
export const sanitizeText = (input: string): string =>
  input.trim().replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');

/** Common form schemas */
export const reportSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(150, 'Title is too long').transform(sanitizeText),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000, 'Description is too long').transform(sanitizeText),
  category: z.string().min(1, 'Category is required'),
  location: z.string().max(200).optional(),
});

export const commentSchema = z.object({
  content: z.string().trim().min(1, 'Comment cannot be empty').max(1000, 'Comment is too long').transform(sanitizeText),
});

export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name is too long').transform(sanitizeText),
  email: z.string().trim().email('Invalid email').max(255),
  subject: z.string().trim().min(1, 'Subject is required').max(200).transform(sanitizeText),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000, 'Message is too long').transform(sanitizeText),
});
