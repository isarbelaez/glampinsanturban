import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { plansData } from '@/data/plans';
import { cabins, getCabin, type CabinSlug } from '@/data/cabins';
import { formatCop, getCabinPrice, getMaxGuests, hasCabinPricing } from '@/lib/pricing';
import { bookingSchema, type BookingFormValues } from './schema';
import { BookingFormField } from './components/BookingFormField';
import { SelectField } from './components/SelectField';
import { GuestCounter } from './components/GuestCounter';
import { DatePickerWithRange } from './components/DatePickerWithRange';
import { FormSection } from './components/FormSection';
import { TextField } from './components/TextField';
import { FieldError } from './components/BookingFormField';
import { BookingSummary, BookingMobileBar } from './components/BookingSummary';
import { HowToBook } from './components/HowToBook';
import { BookingSuccess } from './components/BookingSuccess';
import { parseBookingParams } from './params';
import { estimateBooking } from './estimate';

import { fetchAndParseCalendar, type CalendarEvent } from '@/utils/calendar';

const MASTER_ICS_URL =
  'https://calendar.google.com/calendar/ical/f7bca012556dacd7e1f85534a4bba15936336fd83fa892f62d82c54a7e76848c%40group.calendar.google.com/private-48ed2bac3f163a582a97610d8dc3e1ae/basic.ics';

export function BookingForm({ initialEvents = [] }: { initialEvents?: CalendarEvent[] }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookedEvents, setBookedEvents] = useState<CalendarEvent[]>(initialEvents);
  const [whatsappUrl, setWhatsappUrl] = useState('');

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    // Show errors only after the user leaves a field (or submits), not while typing.
    mode: 'onTouched',
    defaultValues: {
      nombre: '',
      apellido: '',
      cabana: '',
      plan: '',
      personas: 2,
      dateRange: undefined,
    },
  });

  const selectedPlanSlug = watch('plan');
  const selectedPlan = plansData.find((p) => p.slug === selectedPlanSlug);
  const selectedCabin = getCabin(watch('cabana') ?? '');
  const needsCabin = hasCabinPricing(selectedPlanSlug);
  const maxGuests = getMaxGuests(selectedPlan);
  const guests = watch('personas');
  const dateRange = watch('dateRange');
  const estimate = estimateBooking(
    selectedPlan,
    Number(guests) || 1,
    dateRange,
    selectedCabin?.slug
  );

  // Prefill from the home bar and plan/cabin links, e.g. /reservar?cabana=el-cielo&llegada=2026-12-10&salida=2026-12-12&personas=2
  useEffect(() => {
    const { cabana, plan, personas, dateRange } = parseBookingParams(window.location.search);
    if (cabana) setValue('cabana', cabana);
    if (plan) setValue('plan', plan);
    if (personas) setValue('personas', personas);
    if (dateRange) setValue('dateRange', dateRange);
  }, [setValue]);

  // A hostal room takes fewer guests than the general limit: bring the party down to its maximum.
  useEffect(() => {
    if (maxGuests && guests > maxGuests) setValue('personas', maxGuests);
  }, [maxGuests, guests, setValue]);

  useEffect(() => {
    async function loadAvailability() {
      try {
        const events = await fetchAndParseCalendar(MASTER_ICS_URL);
        setBookedEvents(events);
      } catch (error) {
        console.error('Error loading availability:', error);
      }
    }

    loadAvailability();

    // Refresh availability every 2 minutes to detect new Google Calendar events automatically
    const interval = setInterval(loadAvailability, 120000);
    return () => clearInterval(interval);
  }, []);

  const onSubmit = (data: BookingFormValues) => {
    setIsSubmitting(true);

    const planName = selectedPlan?.title || data.plan;
    const message = `Hola! Me gustaría solicitar una reserva:
*Nombre:* ${data.nombre} ${data.apellido}
*Cabaña:* ${selectedCabin?.name ?? 'Por definir'}
*Plan:* ${planName}
*Personas:* ${data.personas}
*Llegada:* ${data.dateRange.from.toLocaleDateString()}
*Salida:* ${data.dateRange.to.toLocaleDateString()}${
      estimate
        ? `
*Estimado:* ${formatCop(estimate.total)} (${estimate.nights} noche(s))`
        : ''
    }`;

    // Using api.whatsapp.com/send which is more reliable across mobile browsers and webviews
    const url = `https://api.whatsapp.com/send?phone=17869097263&text=${encodeURIComponent(message)}`;
    setWhatsappUrl(url);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      setTimeout(() => {
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        if (isMobile) {
          // On mobile, window.location.href doesn't trigger popup blockers and opens WhatsApp directly
          window.location.href = url;
        } else {
          // On desktop, we try opening in a new tab
          try {
            const newWindow = window.open(url, '_blank');
            // If the popup was blocked by the browser, fallback to redirecting current tab
            if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
              window.location.href = url;
            }
          } catch {
            window.location.href = url;
          }
        }
      }, 1500);
    }, 1000);
  };

  if (isSuccess) {
    return <BookingSuccess whatsappUrl={whatsappUrl} onBack={() => setIsSuccess(false)} />;
  }

  const dateError =
    errors.dateRange?.root?.message || (errors.dateRange as { message?: string })?.message;
  const guestCount = Number(guests) || 1;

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
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8"
        >
          <div className="space-y-6">
            <FormSection step={1} title="Tu estadía">
              <div className="grid gap-5 md:grid-cols-2">
                <BookingFormField
                  label="Plan deseado"
                  htmlFor="booking-plan"
                  error={errors.plan?.message}
                >
                  <Controller
                    name="plan"
                    control={control}
                    render={({ field }) => (
                      <SelectField
                        id="booking-plan"
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Selecciona un plan..."
                        options={plansData.map((plan) => ({
                          value: plan.slug,
                          label: plan.title,
                          group: plan.category === 'hostal' ? 'Hostal' : 'Planes de glamping',
                        }))}
                        error={!!errors.plan}
                      />
                    )}
                  />
                </BookingFormField>

                {needsCabin && (
                  <BookingFormField
                    label="Cabaña"
                    htmlFor="booking-cabana"
                    error={errors.cabana?.message}
                  >
                    <Controller
                      name="cabana"
                      control={control}
                      render={({ field }) => (
                        <SelectField
                          id="booking-cabana"
                          value={field.value ?? ''}
                          onChange={field.onChange}
                          placeholder="Selecciona una cabaña..."
                          options={cabins.map((cabin) => {
                            const price = getCabinPrice(selectedPlanSlug, cabin.slug as CabinSlug);
                            return {
                              value: cabin.slug,
                              label: price ? `${cabin.name} - ${formatCop(price)}` : cabin.name,
                            };
                          })}
                          error={!!errors.cabana}
                        />
                      )}
                    />
                  </BookingFormField>
                )}

                <BookingFormField
                  label="Personas"
                  htmlFor="booking-personas"
                  error={errors.personas?.message}
                >
                  <Controller
                    name="personas"
                    control={control}
                    render={({ field }) => (
                      <GuestCounter
                        id="booking-personas"
                        value={field.value}
                        onChange={field.onChange}
                        error={!!errors.personas}
                        max={maxGuests}
                      />
                    )}
                  />
                </BookingFormField>
              </div>
            </FormSection>

            <FormSection step={2} title="Fechas">
              <Controller
                name="dateRange"
                control={control}
                render={({ field }) => (
                  <DatePickerWithRange
                    value={field.value}
                    onChange={field.onChange}
                    bookedEvents={bookedEvents}
                    invalid={!!dateError}
                    errorId="booking-fechas-error"
                  />
                )}
              />
              {dateError && <FieldError id="booking-fechas-error">{dateError}</FieldError>}
            </FormSection>

            <FormSection step={3} title="Tus datos">
              <div className="grid gap-5 md:grid-cols-2">
                <Controller
                  name="nombre"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id="booking-nombre"
                      label="Nombre"
                      autoComplete="given-name"
                      placeholder="Tu nombre"
                      error={errors.nombre?.message}
                    />
                  )}
                />
                <Controller
                  name="apellido"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id="booking-apellido"
                      label="Apellido"
                      autoComplete="family-name"
                      placeholder="Tu apellido"
                      error={errors.apellido?.message}
                    />
                  )}
                />
              </div>
            </FormSection>
          </div>

          <BookingSummary
            cabin={selectedCabin}
            plan={selectedPlan}
            estimate={estimate}
            guests={guestCount}
            isSubmitting={isSubmitting}
          />
          <BookingMobileBar estimate={estimate} isSubmitting={isSubmitting} />
        </form>

        <HowToBook />
      </div>
    </section>
  );
}
