import { z } from 'zod';
import { plansData } from '@/data/plans';
import { getMaxGuests, hasCabinPricing } from '@/lib/pricing';

/** Party size the booking accepts; hostal rooms lower the maximum (see getMaxGuests). */
export const GUESTS = { min: 1, max: 10 } as const;

/**
 * Arrival and departure. While the visitor picks, either date may be missing, so every
 * problem is reported on `dateRange` itself (the calendar is one field) and the output is a
 * complete range.
 */
const dateRangeSchema = z
  .object({ from: z.date().optional(), to: z.date().optional() })
  .optional()
  .superRefine((range, ctx) => {
    if (!range?.from) {
      ctx.addIssue({ code: 'custom', message: 'Selecciona la fecha de llegada' });
    } else if (!range.to) {
      ctx.addIssue({ code: 'custom', message: 'Selecciona la fecha de salida' });
    } else if (range.to <= range.from) {
      ctx.addIssue({ code: 'custom', message: 'La salida debe ser posterior a la llegada' });
    }
  })
  // Only reached when the refinement passed, so both dates are present.
  .transform((range) => ({ from: range!.from!, to: range!.to! }));

const fieldsSchema = z.object({
  nombre: z
    .string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(50, 'Máximo 50 caracteres'),
  apellido: z
    .string()
    .min(2, 'El apellido debe tener al menos 2 caracteres')
    .max(50, 'Máximo 50 caracteres'),
  plan: z.string().min(1, 'Por favor selecciona un plan'),
  cabana: z.string().optional(),
  personas: z
    .number({ message: 'Ingresa un número válido' })
    .int()
    .min(GUESTS.min, 'Mínimo 1 persona')
    .max(GUESTS.max, 'Máximo 10 personas'),
  dateRange: dateRangeSchema,
});

/** The booking request: field rules plus the ones that depend on the chosen plan. */
export const bookingSchema = fieldsSchema.superRefine((data, ctx) => {
  if (hasCabinPricing(data.plan) && !data.cabana) {
    ctx.addIssue({ code: 'custom', path: ['cabana'], message: 'Selecciona una cabaña' });
  }
  const maxGuests = getMaxGuests(plansData.find((plan) => plan.slug === data.plan));
  if (maxGuests && data.personas > maxGuests) {
    ctx.addIssue({
      code: 'custom',
      path: ['personas'],
      message: `Esta habitación recibe máximo ${maxGuests} personas`,
    });
  }
});

/** What the form holds while the visitor types (dates may be missing). */
export type BookingFormInput = z.input<typeof bookingSchema>;
/** A valid request, as the schema outputs it. */
export type BookingRequest = z.output<typeof bookingSchema>;

export const bookingDefaults: BookingFormInput = {
  nombre: '',
  apellido: '',
  plan: '',
  cabana: '',
  personas: 2,
  dateRange: undefined,
};
