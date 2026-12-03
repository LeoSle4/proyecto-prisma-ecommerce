import { CreditCard, Lock, ShieldCheck, Smartphone } from 'lucide-react';
import { Input } from '../../../shared/components';

export function formatCardNumberInput(value = '') {
  const digits = String(value).replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiryInput(value = '') {
  const digits = String(value).replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function sanitizeCvvInput(value = '') {
  return String(value).replace(/\D/g, '').slice(0, 4);
}

/**
 * Panel dinámico de pasarela de pago dentro del Checkout.
 * - TARJETA: captura datos de pago con formato asistido (nunca se guardan en localStorage ni BD).
 * - YAPE / PLIN: permite registrar opcionalmente el código de operación.
 * - EFECTIVO: muestra aclaración de pago contra entrega.
 */
export function PaymentGatewaySection({
  paymentMethod,
  cardData,
  cardErrors,
  onCardChange,
  walletOperationCode,
  onWalletCodeChange,
}) {
  if (paymentMethod === 'TARJETA') {
    return (
      <div className="space-y-4 rounded-2xl border border-secondary-strong bg-surface-hover p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-primary">
              Pasarela de pago segura
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-text border border-emerald-border">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Pago cifrado
          </span>
        </div>

        <Input
          label="Titular de la tarjeta"
          placeholder="Como figura en la tarjeta"
          autoComplete="cc-name"
          value={cardData.holderName}
          error={cardErrors.holderName}
          onChange={(event) => onCardChange('holderName', event.target.value)}
        />

        <Input
          label="Número de tarjeta"
          icon={CreditCard}
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="4532 0151 1283 0366"
          maxLength={19}
          value={cardData.number}
          error={cardErrors.number}
          onChange={(event) => onCardChange('number', formatCardNumberInput(event.target.value))}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Vencimiento (MM/AA)"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="12/28"
            maxLength={5}
            value={cardData.expiry}
            error={cardErrors.expiry}
            onChange={(event) => onCardChange('expiry', formatExpiryInput(event.target.value))}
          />

          <Input
            label="CVV"
            type="password"
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder="123"
            maxLength={4}
            value={cardData.cvv}
            error={cardErrors.cvv}
            onChange={(event) => onCardChange('cvv', sanitizeCvvInput(event.target.value))}
          />
        </div>

        <p className="flex items-start gap-2 text-xs text-gray-500">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-text" aria-hidden="true" />
          <span>
            Tu cobro se valida al instante y tu stock queda reservado de inmediato. No almacenamos
            los datos de tu tarjeta.
          </span>
        </p>
      </div>
    );
  }

  if (paymentMethod === 'YAPE' || paymentMethod === 'PLIN') {
    const label = paymentMethod === 'YAPE' ? 'Yape' : 'Plin';
    return (
      <div className="space-y-3 rounded-2xl border border-gray-200/80 bg-bg p-4">
        <div className="flex items-center gap-2">
          <Smartphone className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-primary">
            Pago con {label}
          </h2>
        </div>
        <p className="text-xs text-gray-600">
          Si ya realizaste el yapeo/plineo, ingresa tu número de operación para agilizar la
          verificación. También puedes dejarlo vacío y enviarnos el comprobante por WhatsApp.
        </p>
        <Input
          label={`Código de operación ${label} (opcional)`}
          placeholder="Ej. 0482913"
          maxLength={60}
          value={walletOperationCode}
          onChange={(event) => onWalletCodeChange(event.target.value)}
        />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200/80 bg-bg p-4 text-xs text-gray-600">
      Tu pedido quedará reservado y coordinarás el pago en efectivo al momento de la entrega.
    </div>
  );
}
