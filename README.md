# Kurdish Date Picker

A reusable React date picker for the Kurdish solar calendar. It supports Sorani (RTL), Kurmanji (LTR), English (LTR), Kurdish leap years, and Gregorian ISO values for APIs and databases.

## Install

```sh
npm install kurdish-date-picker
```

React 18 or newer is required. Import the package stylesheet once:

```tsx
import { KurdishDatePicker } from 'kurdish-date-picker';
import 'kurdish-date-picker/style.css';
```

## Basic use

```tsx
import { useState } from 'react';
import { KurdishDatePicker } from 'kurdish-date-picker';
import 'kurdish-date-picker/style.css';

export function DateField() {
  const [date, setDate] = useState<string | null>(null);

  return (
    <KurdishDatePicker
      value={date}
      onChange={setDate}
      locale="ckb"
      theme="emerald"
      mode="light"
    />
  );
}
```

`onChange` receives a Gregorian date in `YYYY-MM-DD` format. Send that value to the API and store it using a database `DATE` column.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| null` | `undefined` | Controlled Gregorian ISO date (`YYYY-MM-DD`). |
| `onChange` | `(value: string) => void` | — | Called after a valid Kurdish date is selected. |
| `locale` | `ckb \| kmr \| en` | `ckb` | Sorani is RTL. Kurmanji and English are LTR. |
| `theme` | theme name | `emerald` | One of the ten included Tailwind palette based themes. |
| `mode` | `light \| dark` | `light` | Color mode. |
| `label` | `string` | localized label | Accessible field label. |
| `placeholder` | `string` | localized text | Trigger placeholder. |
| `disabled` | `boolean` | `false` | Disables the trigger. |
| `className` | `string` | `''` | Class added to the component root. |

Available themes: `emerald`, `purple`, `ocean-blue`, `turquoise`, `amber`, `magenta`, `indigo`, `coral`, `orange`, and `petrol`.

## Calendar helpers

The package also exports `toGregorianIso`, `fromGregorianIso`, `isValidKurdishDate`, `isKurdishLeapYear`, `getKurdishMonthLength`, and `getKurdishDate` for form validation and non-UI use.

```ts
import { toGregorianIso } from 'kurdish-date-picker';

const iso = toGregorianIso({ year: 2716, month: 12, day: 30 });
// "2017-03-20"
```

