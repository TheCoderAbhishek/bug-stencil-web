import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useIsDesktop } from '@/shared/lib/useMediaQuery';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Choice';
import { SelectField, TextField } from '@/shared/ui/Field';
import { Icon } from '@/shared/ui/Icon';
import { browsers, platforms } from './device';
import type { Draft, FieldKey } from './draft';

interface DeviceFieldProps {
  device: Draft['device'];
  onChange: (device: Draft['device']) => void;
  errorOf: (key: FieldKey) => string | undefined;
}

/** Detected details that the person confirms, corrects or leaves out. */
export function DeviceField({ device, onChange, errorOf }: DeviceFieldProps) {
  const { t } = useTranslation('intake');
  const desktop = useIsDesktop();
  const [changing, setChanging] = useState(false);
  const set = (change: Partial<Draft['device']>) => onChange({ ...device, ...change });

  if (!device.included) {
    return (
      <div className="flex flex-col gap-2">
        <h3 className="type-small font-semibold">{t('device.label')}</h3>
        <p className="type-small text-text-muted">{t('device.leftOut')}</p>
        <Button kind="secondary" icon="plus" onClick={() => set({ included: true })} className="self-start">
          {t('device.add')}
        </Button>
      </div>
    );
  }

  const hasError = (['browser', 'platform', 'width', 'height'] as const).some((key) => errorOf(key));
  const editing = desktop || changing || hasError;
  const known = (value: string) => value.trim() || t('device.unknown');

  const choice = (key: 'browser' | 'platform', names: readonly string[]) => (
    <SelectField
      id={`report-${key}`}
      label={t(`device.${key}`)}
      value={device[key]}
      error={errorOf(key)}
      onChange={(event) => set({ [key]: event.target.value })}
    >
      {names.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
      <option value="Other">{t('device.other')}</option>
      <option value="">{t('device.unknown')}</option>
    </SelectField>
  );

  const dimension = (key: 'width' | 'height') => (
    <TextField
      id={`report-${key}`}
      label={t(`device.${key}`)}
      inputMode="numeric"
      autoComplete="off"
      value={device[key]}
      placeholder={t('device.unknown')}
      error={errorOf(key)}
      onChange={(event) => set({ [key]: event.target.value })}
    />
  );

  return (
    <div className="flex flex-col gap-2">
      <div>
        <h3 className="type-small font-semibold">{t('device.label')}</h3>
        <p className="type-small text-text-muted">{t('device.hint')}</p>
      </div>

      {editing ? (
        <div className="grid grid-cols-1 gap-4 min-[24rem]:grid-cols-2">
          {choice('browser', browsers)}
          {choice('platform', platforms)}
          {dimension('width')}
          {dimension('height')}
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-tile border border-border-subtle bg-surface-sunken p-3">
          <span className="material-plate grid size-11 shrink-0 place-items-center rounded-tile text-on-header-brand">
            <Icon name="mobile" size={18} />
          </span>
          <p className="min-w-0 flex-1 type-small">
            <span className="block font-semibold">
              {known(device.browser)}, {known(device.platform)}
            </span>
            <span className="text-text-muted">
              {t('device.size', { width: known(device.width), height: known(device.height) })}
            </span>
          </p>
          <Button kind="ghost" onClick={() => setChanging(true)}>
            {t('device.change')}
          </Button>
        </div>
      )}

      <Checkbox
        label={t('device.confirm')}
        checked={device.confirmed}
        onChange={(event) => set({ confirmed: event.target.checked })}
      />
      <Button kind="ghost" onClick={() => set({ included: false, confirmed: false })} className="self-start">
        {t('device.leaveOut')}
      </Button>
    </div>
  );
}
