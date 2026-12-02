import { useEffect, useState } from 'react';
import { useForm, useSelector } from '@tanstack/react-form';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import type { DateRange } from 'react-day-picker';
import { plansData } from '@/data/plans';
import { cabins, getCabin } from '@/data/cabins';
import { formatCop, getCabinPrice, getMaxGuests, hasCabinPricing } from '@/lib/pricing';
import { whatsappUrl } from '@/lib/site';
import type { CalendarEvent } from '@/utils/calendar';
import { bookingDefaults, bookingSchema } from './schema';
import { availabilityQuery } from './availability';
import { estimateBooking } from './estimate';
import { buildBookingMessage, openWhatsApp } from './message';
import { parseBookingParams } from './params';
import { BookingFormField, FieldError } from './components/BookingFormField';
import { ResponsiveSelect } from '@/components/form/ResponsiveSelect';
import { GuestPicker } from '@/components/form/GuestPicker';
import { DatePickerWithRange } from './components/DatePickerWithRange';
import { FormSection } from './components/FormSection';
import { TextField } from './components/TextField';
import { BookingSummary, BookingMobileBar } from './components/BookingSummary';
import { HowToBook } from './components/HowToBook';
import { BookingSuccess } from './components/BookingSuccess';

// How long the confirmation stays on screen before WhatsApp opens.
const REDIRECT_DELAY_MS = 1500;

const PLAN_OPTIONS = plansData.map((plan) => ({
  value: plan.slug,
  label: plan.title,
  group: plan.category === 'hostal' ? 'Hostal' : 'Planes de glamping',
}));

const findPlan = (slug: string) => plansData.find((plan) => plan.slug === slug);

/** The party size the plan allows: hostal rooms take fewer guests than the general limit. */
const fitGuests = (planSlug: string, guests: number) => {
  const max = getMaxGuests(findPlan(planSlug));
  return max ? Math.min(guests, max) : guests;
};

/** A field's first error, shown once the visitor leaves the field or tries to submit. */
function visibleError(meta: { isBlurred: boolean; errors: unknown[] }, submitted: boolean) {
  if (!meta.isBlurred && !submitted) return undefined;
  const [error] = meta.errors;
  if (!error) return undefined;
  return typeof error === 'string' ? error : (error as { message?: string }).message;
}

interface BookingFormProps {
  /** Booked stays read when the page was built; the form keeps them fresh. */
  initialEvents?: CalendarEvent[];
}

/** Island entry: each Astro island is its own React root, so it brings its query client. */
export function BookingForm({ initialEvents = [] }: BookingFormProps) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      <BookingFormContent initialEvents={initialEvents} />
    </QueryClientProvider>
  );
}

function BookingFormContent({ initialEvents = [] }: BookingFormProps) {
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const { data: bookedEvents } = useQuery(availabilityQuery(initialEvents));

  const form = useForm({
    defaultValues: bookingDefaults,
    // One schema validates the whole request; its issues land on the fields by path.
    validators: { onChange: bookingSchema, onSubmit: bookingSchema },
    onSubmit: ({ value }) => {
      const request = bookingSchema.parse(value);
      const plan = findPlan(request.plan);
      const cabin = getCabin(request.cabana ?? '');
      const estimate = estimateBooking(plan, request.personas, request.dateRange, cabin?.slug);
      const url = whatsappUrl(buildBookingMessage(request, { plan, cabin, estimate }));
      setSentUrl(url);
      setTimeout(() => openWhatsApp(url), REDIRECT_DELAY_MS);
    },
  });

  const values = useSelector(form.store, (state) => state.values);
  const submitted = useSelector(form.store, (state) => state.submissionAttempts > 0);
  const isSubmitting = useSelector(form.store, (state) => state.isSubmitting);

  const selectedPlan = findPlan(values.plan);
  const selectedCabin = getCabin(values.cabana ?? '');
  const needsCabin = hasCabinPricing(values.plan);
  const guests = Number(values.personas) || 1;
  const estimate = estimateBooking(selectedPlan, guests, values.dateRange, selectedCabin?.slug);

  // Prefill from the home bar and plan/cabin links, e.g. /reservar?alojamiento=el-cielo&personas=2
  useEffect(() => {
    const { cabana, plan, personas, dateRange } = parseBookingParams(window.location.search);
    if (cabana) form.setFieldValue('cabana', cabana);
    if (plan) form.setFieldValue('plan', plan);
    if (personas) form.setFieldValue('personas', fitGuests(plan ?? '', personas));
    if (dateRange) form.setFieldValue('dateRange', dateRange);
  }, [form]);

  if (sentUrl) {
    return <BookingSuccess whatsappUrl={sentUrl} onBack={() => setSentUrl(null)} />;
  }

  return (
    <section className="bg-background pt-32 pb-32 md:pt-40 lg:pb-24" id="reservar">
      <div className="container mx-auto px-5 md:px-8">
        <div className="mb-10 max-w-2xl md:mb-12">
          <h1 className="text-foreground font-display text-4xl font-semibold tracking-[-0.02em] text-balance md:text-6xl">
            Reserva tu estadía
          </h1>
          <p className="text-muted-foreground mt-4 text-base md:text-lg">
            Cuéntanos qué plan, en qué cabaña o habitación y qué fechas. Te confirmamos por
            WhatsApp.
          </p>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            void form.handleSubmit();
          }}
          noValidate
          className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8"
        >
          <div className="space-y-6">
            <FormSection step={1} title="Tu estadía">
              <div className="grid gap-5 md:grid-cols-2">
                <form.Field
                  name="plan"
                  listeners={{
                    onChange: ({ value }) => {
                      const current = form.getFieldValue('personas');
                      const fitted = fitGuests(value, current);
                      if (fitted !== current) form.setFieldValue('personas', fitted);
                    },
                  }}
                >
                  {(field) => {
                    const error = visibleError(field.state.meta, submitted);
                    return (
                      <BookingFormField label="Plan deseado" htmlFor="booking-plan" error={error}>
                        <ResponsiveSelect
                          id="booking-plan"
                          value={field.state.value}
                          onChange={field.handleChange}
                          placeholder="Selecciona un plan..."
                          options={PLAN_OPTIONS}
                          invalid={!!error}
                          aria-describedby={error ? 'booking-plan-error' : undefined}
                        />
                      </BookingFormField>
                    );
                  }}
                </form.Field>

                {needsCabin && (
                  <form.Field name="cabana">
                    {(field) => {
                      const error = visibleError(field.state.meta, submitted);
                      return (
                        <BookingFormField label="Cabaña" htmlFor="booking-cabana" error={error}>
                          <ResponsiveSelect
                            id="booking-cabana"
                            value={field.state.value ?? ''}
                            onChange={field.handleChange}
                            placeholder="Selecciona una cabaña..."
                            options={cabins.map((cabin) => {
                              const price = getCabinPrice(values.plan, cabin.slug);
                              return {
                                value: cabin.slug,
                                label: price ? `${cabin.name} - ${formatCop(price)}` : cabin.name,
                              };
                            })}
                            invalid={!!error}
                            aria-describedby={error ? 'booking-cabana-error' : undefined}
                          />
                        </BookingFormField>
                      );
                    }}
                  </form.Field>
                )}

                <form.Field name="personas">
                  {(field) => {
                    const error = visibleError(field.state.meta, submitted);
                    return (
                      <BookingFormField label="Personas" htmlFor="booking-personas" error={error}>
                        <GuestPicker
                          id="booking-personas"
                          value={field.state.value}
                          onChange={field.handleChange}
                          invalid={!!error}
                          aria-describedby={error ? 'booking-personas-error' : undefined}
                          max={getMaxGuests(selectedPlan)}
                        />
                      </BookingFormField>
                    );
                  }}
                </form.Field>
              </div>
            </FormSection>

            <FormSection step={2} title="Fechas">
              <form.Field name="dateRange">
                {(field) => {
                  const error = visibleError(field.state.meta, submitted);
                  return (
                    <>
                      <DatePickerWithRange
                        value={field.state.value as DateRange | undefined}
                        onChange={field.handleChange}
                        bookedEvents={bookedEvents}
                        invalid={!!error}
                        errorId="booking-fechas-error"
                      />
                      {error && <FieldError id="booking-fechas-error">{error}</FieldError>}
                    </>
                  );
                }}
              </form.Field>
            </FormSection>

            <FormSection step={3} title="Tus datos">
              <div className="grid gap-5 md:grid-cols-2">
                <form.Field name="nombre">
                  {(field) => (
                    <TextField
                      id="booking-nombre"
                      name={field.name}
                      label="Nombre"
                      autoComplete="given-name"
                      placeholder="Tu nombre"
                      value={field.state.value}
                      onChange={(event) => field.handleChange(event.target.value)}
                      onBlur={field.handleBlur}
                      error={visibleError(field.state.meta, submitted)}
                    />
                  )}
                </form.Field>
                <form.Field name="apellido">
                  {(field) => (
                    <TextField
                      id="booking-apellido"
                      name={field.name}
                      label="Apellido"
                      autoComplete="family-name"
                      placeholder="Tu apellido"
                      value={field.state.value}
                      onChange={(event) => field.handleChange(event.target.value)}
                      onBlur={field.handleBlur}
                      error={visibleError(field.state.meta, submitted)}
                    />
                  )}
                </form.Field>
              </div>
            </FormSection>
          </div>

          <BookingSummary
            cabin={selectedCabin}
            plan={selectedPlan}
            estimate={estimate}
            guests={guests}
            isSubmitting={isSubmitting}
          />
          <BookingMobileBar estimate={estimate} isSubmitting={isSubmitting} />
        </form>

        <HowToBook />
      </div>
    </section>
  );
}
