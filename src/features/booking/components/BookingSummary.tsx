import { formatCop } from '@/lib/pricing';
import type { Cabin } from '@/data/cabins';
import type { Plan } from '@/data/plans';
import type { BookingEstimate } from '../estimate';
import { primaryButtonClass } from './fieldStyles';

interface SummaryProps {
  cabin?: Cabin;
  plan?: Plan;
  estimate: BookingEstimate | null;
  guests: number;
  isSubmitting: boolean;
}

function SubmitButton({ isSubmitting }: { isSubmitting: boolean }) {
  return (
    <button
      type="submit"
      disabled={isSubmitting}
      aria-busy={isSubmitting}
      className={primaryButtonClass}
    >
      {isSubmitting ? 'Procesando...' : 'Solicitar reserva'}
    </button>
  );
}

/** Desktop sticky card: photo, plan, nights x price, 50% deposit, note and the single primary action. */
export function BookingSummary({ cabin, plan, estimate, guests, isSubmitting }: SummaryProps) {
  const image = cabin?.image ?? plan?.image;
  return (
    <aside
      aria-label="Resumen de tu reserva"
      className="bg-card border-border overflow-hidden rounded-lg border lg:sticky lg:top-24"
    >
      {image && (
        <img
          src={image}
          alt={cabin?.name ?? plan?.title ?? ''}
          width={640}
          height={400}
          loading="lazy"
          className="aspect-[8/5] w-full object-cover"
        />
      )}
      <div className="space-y-4 p-5 md:p-6">
        <div>
          <h2 className="font-display text-foreground text-2xl font-semibold tracking-[-0.02em]">
            {cabin?.name ?? 'Tu estadía'}
          </h2>
          <p className="text-muted-foreground text-base">
            {plan ? plan.title : 'Elige un plan para ver el valor'}
            {` · ${guests} ${guests === 1 ? 'persona' : 'personas'}`}
          </p>
        </div>

        <div aria-live="polite" className="border-border space-y-2 border-t pt-4 text-base">
          {estimate ? (
            <>
              <p className="flex justify-between gap-4">
                <span>
                  {estimate.nights} {estimate.nights === 1 ? 'noche' : 'noches'} x{' '}
                  {formatCop(estimate.perNight)}
                </span>
                <span className="font-display text-foreground text-xl font-semibold">
                  {formatCop(estimate.total)}
                </span>
              </p>
              <p className="text-muted-foreground flex justify-between gap-4">
                <span>Anticipo del 50% para reservar</span>
                <span>{formatCop(estimate.deposit)}</span>
              </p>
            </>
          ) : (
            <p className="text-muted-foreground">Elige plan y fechas para ver el estimado.</p>
          )}
        </div>

        <p className="text-muted-foreground text-sm">
          Valor estimado, sujeto a confirmación por WhatsApp. El 50% se paga al reservar y el resto
          1 día antes de la llegada.
        </p>

        <div className="hidden lg:block">
          <SubmitButton isSubmitting={isSubmitting} />
        </div>
      </div>
    </aside>
  );
}

/** Mobile sticky bottom bar with the total and the same submit button. */
export function BookingMobileBar({
  estimate,
  isSubmitting,
}: Pick<SummaryProps, 'estimate' | 'isSubmitting'>) {
  return (
    <div className="bg-card border-border fixed inset-x-0 bottom-0 z-40 border-t px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-muted-foreground text-sm">{estimate ? 'Total estimado' : 'Total'}</p>
          <p className="font-display text-foreground truncate text-xl font-semibold">
            {estimate ? formatCop(estimate.total) : 'Por definir'}
          </p>
        </div>
        <div className="w-44 shrink-0">
          <SubmitButton isSubmitting={isSubmitting} />
        </div>
      </div>
    </div>
  );
}
