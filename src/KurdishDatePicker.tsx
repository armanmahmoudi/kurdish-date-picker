import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  fromGregorianIso,
  getKurdishDate,
  getKurdishMonthLength,
  isKurdishLeapYear,
  isValidKurdishDate,
  toGregorianIso,
  type KurdishDateParts,
} from './calendar';

export type KurdishDatePickerLocale = 'ckb' | 'kmr' | 'en';
export type KurdishDatePickerTheme = 'emerald' | 'purple' | 'ocean-blue' | 'turquoise' | 'amber' | 'magenta' | 'indigo' | 'coral' | 'orange' | 'petrol';
export type KurdishDatePickerMode = 'light' | 'dark';

export interface KurdishDatePickerProps {
  /** Gregorian ISO date (`YYYY-MM-DD`) controlled by the parent. */
  value?: string | null;
  /** Called with a Gregorian ISO date after a valid Kurdish date is chosen. */
  onChange?: (gregorianIso: string) => void;
  locale?: KurdishDatePickerLocale;
  theme?: KurdishDatePickerTheme;
  mode?: KurdishDatePickerMode;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

interface Copy {
  label: string; placeholder: string; day: string; month: string; year: string; convert: string;
  previous: string; next: string; leap: string; common: string; invalid: string; selected: string; gregorian: string;
  weekdays: string[]; months: string[];
}

const copy: Record<KurdishDatePickerLocale, Copy> = {
  ckb: {
    label: 'بەروار', placeholder: 'بەروار هەڵبژێرە', day: 'ڕۆژ', month: 'مانگ', year: 'ساڵی کوردی',
    convert: 'پشکنینی بەروار', previous: 'مانگی پێشوو', next: 'مانگی دواتر', leap: 'ئەمساڵ کبیسەیە', common: 'ئەمساڵ کبیسە نییە',
    invalid: 'ئەم بەروارە لە ساڵنامەی کوردیدا دروست نییە.', selected: 'بەرواری هەڵبژێردراو', gregorian: 'نرخی ئامادە بۆ دیتابەیس',
    weekdays: ['شەممە', 'یەکشەممە', 'دووشەممە', 'سێشەممە', 'چوارشەممە', 'پێنجشەممە', 'هەینی'],
    months: ['خاکەلێوە', 'بانەمەڕ', 'جۆزەردان', 'پووشپەڕ', 'گەلاوێژ', 'خەرمانان', 'ڕەزبەر', 'خەزەڵوەر', 'سەرماوەز', 'بەفرانبار', 'ڕێبەندان', 'ڕەشەمە'],
  },
  kmr: {
    label: 'Dîrok', placeholder: 'Dîrokê hilbijêre', day: 'Roj', month: 'Meh', year: 'Sala Kurdî',
    convert: 'Dîrokê kontrol bike', previous: 'Meha berê', next: 'Meha pêş', leap: 'Ev sal saleke biser e', common: 'Ev sal ne biser e',
    invalid: 'Ev dîrok di salnameya Kurdî de ne derbasdar e.', selected: 'Dîroka hilbijartî', gregorian: 'Nirxa ji bo danegehê',
    weekdays: ['Şemî', 'Yekşem', 'Duşem', 'Sêşem', 'Çarşem', 'Pêncşem', 'În'],
    months: ['Xakelêwe', 'Banemer', 'Cozerdan', 'Pûşper', 'Gelawêj', 'Xermanan', 'Rezber', 'Xezelwer', 'Sermawez', 'Befranbar', 'Rêbendan', 'Reşeme'],
  },
  en: {
    label: 'Date', placeholder: 'Choose a date', day: 'Day', month: 'Month', year: 'Kurdish year',
    convert: 'Check date', previous: 'Previous month', next: 'Next month', leap: 'Leap year', common: 'Common year',
    invalid: 'This date is not valid in the Kurdish calendar.', selected: 'Selected date', gregorian: 'Gregorian value for database',
    weekdays: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    months: ['Xakelêwe', 'Banemer', 'Cozerdan', 'Pûşper', 'Gelawêj', 'Xermanan', 'Rezber', 'Xezelwer', 'Sermawez', 'Befranbar', 'Rêbendan', 'Reşeme'],
  },
};

function displayDigits(value: number | string, locale: KurdishDatePickerLocale) {
  const text = String(value);
  return locale === 'ckb' ? text.replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]) : text;
}

function normalizeDigits(value: string) {
  return [...value].map((character) => {
    const arabic = '٠١٢٣٤٥٦٧٨٩'.indexOf(character);
    if (arabic >= 0) return String(arabic);
    const persian = '۰۱۲۳۴۵۶۷۸۹'.indexOf(character);
    return persian >= 0 ? String(persian) : character;
  }).join('');
}

function gregorianWeekday(parts: Pick<KurdishDateParts, 'year' | 'month'>) {
  const iso = toGregorianIso({ ...parts, day: 1 });
  if (!iso) return 0;
  return (new Date(`${iso}T00:00:00Z`).getUTCDay() + 1) % 7;
}

export function KurdishDatePicker({
  value,
  onChange,
  locale = 'ckb',
  theme = 'emerald',
  mode = 'light',
  label,
  placeholder,
  disabled = false,
  className = '',
}: KurdishDatePickerProps) {
  const strings = copy[locale];
  const dir = locale === 'ckb' ? 'rtl' : 'ltr';
  const [internalValue, setInternalValue] = useState<string | null>(value ?? null);
  const selectedIso = value === undefined ? internalValue : value;
  const today = getKurdishDate(new Date());
  const selectedParts = useMemo(() => selectedIso ? fromGregorianIso(selectedIso) : null, [selectedIso]);
  const [view, setView] = useState({ year: selectedParts?.year ?? today.year, month: selectedParts?.month ?? today.month });
  const [fields, setFields] = useState({ day: selectedParts?.day ? String(selectedParts.day) : '', month: String(selectedParts?.month ?? today.month), year: String(selectedParts?.year ?? today.year) });
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value === undefined) return;
    const parts = value ? fromGregorianIso(value) : null;
    setInternalValue(value ?? null);
    if (parts) {
      setFields({ day: String(parts.day), month: String(parts.month), year: String(parts.year) });
      setView({ year: parts.year, month: parts.month });
    }
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const commit = (iso: string, parts: KurdishDateParts) => {
    setInternalValue(iso);
    setFields({ day: String(parts.day), month: String(parts.month), year: String(parts.year) });
    setView({ year: parts.year, month: parts.month });
    setError('');
    setOpen(false);
    onChange?.(iso);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parts = {
      day: Number(normalizeDigits(fields.day)),
      month: Number(normalizeDigits(fields.month)),
      year: Number(normalizeDigits(fields.year)),
    };
    const iso = isValidKurdishDate(parts) ? toGregorianIso(parts) : null;
    if (!iso) { setError(strings.invalid); return; }
    commit(iso, parts);
  };

  const changeMonth = (amount: number) => {
    const absolute = view.year * 12 + view.month - 1 + amount;
    setView({ year: Math.floor(absolute / 12), month: (absolute % 12) + 1 });
  };
  const firstWeekday = gregorianWeekday(view);
  const monthLength = getKurdishMonthLength(view.year, view.month);
  const cellCount = Math.ceil((firstWeekday + monthLength) / 7) * 7;
  const cells = Array.from({ length: cellCount }, (_, index) => {
    const day = index - firstWeekday + 1;
    if (day < 1 || day > monthLength) return null;
    const parts = { ...view, day };
    const iso = toGregorianIso(parts) ?? '';
    return { day, iso, selected: iso === selectedIso };
  });
  const selectedText = selectedParts
    ? `${displayDigits(selectedParts.day, locale)}${locale === 'ckb' ? 'ی ' : ' '}${strings.months[selectedParts.month - 1]} ${displayDigits(selectedParts.year, locale)}`
    : '';
  const monthTitle = `${strings.months[view.month - 1]} ${displayDigits(view.year, locale)}`;

  return (
    <div ref={rootRef} className={`kdp ${className}`} dir={dir} lang={locale} data-theme={theme} data-mode={mode}>
      <div className="kdp__field-label">{label ?? strings.label}</div>
      <button
        type="button"
        className="kdp__trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
      >
        <span className={selectedText ? 'kdp__value' : 'kdp__placeholder'}>{selectedText || placeholder || strings.placeholder}</span>
        <span className={`kdp__chevron${open ? ' kdp__chevron--open' : ''}`} aria-hidden="true">⌄</span>
      </button>

      {open && <div className="kdp__popover" role="dialog" aria-label={label ?? strings.label}>
        <form className="kdp__form" onSubmit={submit}>
          <div className="kdp__inputs">
            <label className="kdp__label">{strings.day}
              <input className="kdp__input" inputMode="numeric" value={displayDigits(fields.day, locale)} onChange={(event) => { const day = event.currentTarget.value; setFields((current) => ({ ...current, day })); }} aria-invalid={Boolean(error)} />
            </label>
            <label className="kdp__label">{strings.month}
              <select className="kdp__input" value={fields.month} onChange={(event) => { const month = event.currentTarget.value; setFields((current) => ({ ...current, month })); }} aria-invalid={Boolean(error)}>
                {strings.months.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}
              </select>
            </label>
            <label className="kdp__label">{strings.year}
              <input className="kdp__input" inputMode="numeric" value={displayDigits(fields.year, locale)} onChange={(event) => { const year = event.currentTarget.value; setFields((current) => ({ ...current, year })); }} aria-invalid={Boolean(error)} />
            </label>
          </div>
          <div className="kdp__form-actions">
            <span className="kdp__year-kind">{isKurdishLeapYear(view.year) ? strings.leap : strings.common}</span>
            <button className="kdp__convert" type="submit">{strings.convert}</button>
          </div>
          {error && <p className="kdp__error" role="alert">{error}</p>}
        </form>

        <div className="kdp__calendar">
          <div className="kdp__calendar-head">
            <button type="button" className="kdp__nav" aria-label={strings.previous} onClick={() => changeMonth(-1)}>‹</button>
            <strong className="kdp__month-title">{monthTitle}</strong>
            <button type="button" className="kdp__nav" aria-label={strings.next} onClick={() => changeMonth(1)}>›</button>
          </div>
          <div className="kdp__grid" role="grid" aria-label={monthTitle}>
            {strings.weekdays.map((weekday) => <span className="kdp__weekday" key={weekday}>{weekday}</span>)}
            {cells.map((cell, index) => cell ? (
              <button
                type="button"
                aria-selected={cell.selected}
                aria-label={`${displayDigits(cell.day, locale)} ${strings.months[view.month - 1]} ${displayDigits(view.year, locale)}`}
                className={`kdp__day${cell.selected ? ' kdp__day--selected' : ''}`}
                key={cell.iso}
                onClick={() => commit(cell.iso, { ...view, day: cell.day })}
              >{displayDigits(cell.day, locale)}</button>
            ) : <span className="kdp__empty" key={`empty-${index}`} aria-hidden="true" />)}
          </div>
        </div>
        {selectedParts && selectedIso && <div className="kdp__result" aria-live="polite">
          <strong>{strings.selected}: {selectedText}</strong>
          <span>{strings.gregorian}: <code dir="ltr">{selectedIso}</code></span>
        </div>}
      </div>}
    </div>
  );
}
