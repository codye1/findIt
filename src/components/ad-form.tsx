"use client";

import Link from "next/link";
import { useActionState, useId, useLayoutEffect, useState } from "react";
import { createAd, updateAd, type AdActionState } from "@/actions/ad-actions";
import { Alert } from "@/components/ui/alert";
import { Field, fieldA11y } from "@/components/ui/field";
import { styles } from "@/components/ui/styles";
import {
  AD_LIMITS,
  AD_TYPE_LABELS,
  getTodayIsoDate,
  type AdField,
  type AdFormValues,
} from "@/domain/ad";
import { CONTACT_TYPE_LABELS } from "@/domain/contact";
import { PHOTO_MAX_BYTES, PHOTO_TOO_LARGE_MESSAGE, PHOTO_TYPES } from "@/domain/photo";

const initialState: AdActionState = {};

interface AdFormProps {
  adId?: string;
  initialValues?: AdFormValues;
}

/**
 * Next.js (cacheComponents) не розмонтовує попередню сторінку, а лише ховає її.
 * Новий `key` після приховування очищає введене та старі помилки.
 */
export default function AdForm(props: AdFormProps) {
  const [version, setVersion] = useState(0);
  useLayoutEffect(() => () => setVersion((current) => current + 1), []);

  return <AdFormFields key={version} {...props} />;
}

function AdFormFields({ adId, initialValues }: AdFormProps) {
  // Прихована сторінка лишається в DOM, тому id мають бути унікальними.
  const uid = useId();
  const fieldId = (name: AdField) => `${uid}-${name}`;
  const [state, formAction, pending] = useActionState(adId ? updateAd : createAd, initialState);
  const values = state.values ?? initialValues;
  const errors = state.errors ?? {};

  const textField = (name: Exclude<keyof typeof AD_LIMITS, "description">, placeholder: string) => ({
    ...fieldA11y(fieldId(name), errors[name]),
    className: styles.field,
    defaultValue: values?.[name],
    maxLength: AD_LIMITS[name],
    name,
    placeholder,
    required: name !== "place",
  });
  const error = (name: AdField) => ({ id: fieldId(name), error: errors[name] });

  return (
    <form action={formAction} className={`${styles.card} space-y-5 p-5 sm:p-8`}>
      {adId && <input name="id" type="hidden" value={adId} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field {...error("type")} label="Тип оголошення">
          <select
            // React не оновлює defaultValue у <select> після монтування, тому потрібен key.
            // Він має стояти перед spread, інакше React попереджає про відсутні key в option.
            key={values?.type}
            {...fieldA11y(fieldId("type"), errors.type)}
            className={styles.field}
            defaultValue={values?.type ?? ""}
            name="type"
            required
          >
            <option disabled value="">
              Оберіть тип
            </option>
            {Object.entries(AD_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field {...error("eventDate")} label="Дата події">
          <input
            {...fieldA11y(fieldId("eventDate"), errors.eventDate)}
            className={styles.field}
            defaultValue={values?.eventDate}
            max={getTodayIsoDate()}
            name="eventDate"
            required
            type="date"
          />
        </Field>
        <Field {...error("title")} className="sm:col-span-2" label="Назва">
          <input {...textField("title", "Наприклад, чорний гаманець")} />
        </Field>
        <Field {...error("category")} label="Категорія">
          <input {...textField("category", "Наприклад, документи")} />
        </Field>
        <Field {...error("city")} label="Населений пункт">
          <input {...textField("city", "Наприклад, Виноградів")} />
        </Field>
        <Field {...error("place")} className="sm:col-span-2" label="Місце" optional>
          <input {...textField("place", "Наприклад, біля автовокзалу")} />
        </Field>
        <Field {...error("contactType")} label="Спосіб контакту">
          <select
            // React не оновлює defaultValue у <select> після монтування, тому потрібен key.
            // Він має стояти перед spread, інакше React попереджає про відсутні key в option.
            key={values?.contactType}
            {...fieldA11y(fieldId("contactType"), errors.contactType)}
            className={styles.field}
            defaultValue={values?.contactType ?? ""}
            name="contactType"
            required
          >
            <option disabled value="">
              Оберіть спосіб
            </option>
            {Object.entries(CONTACT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field {...error("contactValue")} label="Контактні дані (видно всім)">
          <input {...textField("contactValue", "name@example.com, @username або +380501234567")} />
        </Field>
        <Field {...error("description")} className="sm:col-span-2" label="Опис">
          <textarea
            {...fieldA11y(fieldId("description"), errors.description)}
            className={`${styles.field} min-h-36 resize-y leading-7`}
            defaultValue={values?.description}
            maxLength={AD_LIMITS.description}
            name="description"
            placeholder="Опишіть річ, особливі ознаки та обставини"
            required
          />
        </Field>
        {!adId && (
          <Field
            className="sm:col-span-2"
            error={errors.photo}
            id={`${uid}-photo`}
            label="Фото (JPEG, PNG або WebP, до 5 МБ)"
            optional
          >
            <input
              {...fieldA11y(`${uid}-photo`, errors.photo)}
              accept={PHOTO_TYPES.join(",")}
              className={styles.field}
              name="photo"
              // Завеликий файл перевищив би обмеження запиту ще до серверної перевірки.
              onChange={({ currentTarget: input }) => {
                const tooLarge = (input.files?.[0]?.size ?? 0) > PHOTO_MAX_BYTES;
                input.setCustomValidity(tooLarge ? PHOTO_TOO_LARGE_MESSAGE : "");
                input.reportValidity();
              }}
              type="file"
            />
          </Field>
        )}
      </div>
      <Alert message={state.message} />
      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
        <Link className={styles.buttonSecondary} href={adId ? `/ads/${adId}` : "/ads"}>
          Скасувати
        </Link>
        <button className={styles.buttonPrimary} disabled={pending} type="submit">
          {pending ? "Збереження…" : adId ? "Зберегти зміни" : "Опублікувати"}
        </button>
      </div>
    </form>
  );
}
