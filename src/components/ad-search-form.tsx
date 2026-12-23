"use client";

import Form from "next/form";
import Link from "next/link";
import { useId, useLayoutEffect, useRef } from "react";
import { Field } from "@/components/ui/field";
import { styles } from "@/components/ui/styles";
import { AD_LIMITS, AD_TYPE_LABELS } from "@/domain/ad";
import { readSearchValues, type SearchValues } from "@/domain/ad-search";

/** Пауза після останньої зміни, після якої запускається пошук. */
const SEARCH_DELAY_MS = 400;

/** GET-форма: параметри пошуку зберігаються в URL. */
export function AdSearchForm({ values }: { values: SearchValues }) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const timer = useRef<number>(undefined);
  /** Запити, надіслані формою, відповідь на які ще не прийшла. */
  const sent = useRef(new Set<string>());
  const urlKey = JSON.stringify(values);

  const cancelScheduled = () => window.clearTimeout(timer.current);
  const scheduleSearch = () => {
    cancelScheduled();
    timer.current = window.setTimeout(() => formRef.current?.requestSubmit(), SEARCH_DELAY_MS);
  };
  const fill = (next: Partial<SearchValues>) => {
    for (const element of formRef.current?.elements ?? []) {
      if (element instanceof HTMLInputElement || element instanceof HTMLSelectElement) {
        element.value = next[element.name as keyof SearchValues] ?? "";
      }
    }
  };

  // Поля оновлюються з URL лише тоді, коли його змінила не сама форма («Назад», посилання),
  // інакше відповідь на попередній запит стерла б щойно набраний текст.
  useLayoutEffect(() => {
    if (sent.current.delete(urlKey)) return;
    sent.current.clear();
    cancelScheduled();
    fill(JSON.parse(urlKey) as SearchValues);
  }, [urlKey]);

  useLayoutEffect(() => cancelScheduled, []);
  const input = (name: keyof SearchValues) => ({
    id: `${uid}-${name}`,
    name,
    className: styles.field,
    defaultValue: values[name],
  });

  return (
    <Form
      action="/ads"
      className={`${styles.card} mb-7 space-y-4 p-5`}
      onInput={scheduleSearch}
      onSubmit={(event) => {
        cancelScheduled();
        const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
        const key = JSON.stringify(readSearchValues(data));
        if (key !== urlKey || sent.current.size > 0) sent.current.add(key);
      }}
      ref={formRef}
      // Без нового запису в історії після кожної паузи та без прокручування сторінки.
      replace
      role="search"
      scroll={false}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field className="sm:col-span-2 lg:col-span-3" id={`${uid}-q`} label="Пошук за словами">
          <input {...input("q")} placeholder="Назва або опис" type="search" />
        </Field>
        <Field id={`${uid}-type`} label="Тип">
          <select {...input("type")}>
            <option value="">Усі</option>
            {Object.entries(AD_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field id={`${uid}-category`} label="Категорія">
          <input {...input("category")} maxLength={AD_LIMITS.category} />
        </Field>
        <Field id={`${uid}-city`} label="Населений пункт">
          <input {...input("city")} maxLength={AD_LIMITS.city} />
        </Field>
        <Field id={`${uid}-from`} label="Дата події від">
          <input {...input("from")} type="date" />
        </Field>
        <Field id={`${uid}-to`} label="Дата події до">
          <input {...input("to")} type="date" />
        </Field>
      </div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          className={styles.buttonSecondary}
          href="/ads"
          onClick={() => {
            cancelScheduled();
            fill({});
          }}
          scroll={false}
        >
          Скинути
        </Link>
        <button className={styles.buttonPrimary} type="submit">
          Знайти
        </button>
      </div>
    </Form>
  );
}
