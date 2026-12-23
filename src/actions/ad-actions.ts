"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adRepository } from "@/data/ad-repository";
import { getServerSession } from "@/data/auth-session";
import {
  AdNotFoundError,
  validateAdInput,
  type AdFieldErrors,
  type AdFormValues,
} from "@/domain/ad";
import { isAdOwner } from "@/domain/ad-access";

export interface AdActionState {
  message?: string;
  errors?: AdFieldErrors;
  /** Введені значення повертаються у форму, щоб не губитися після помилки. */
  values?: AdFormValues;
}

const NOT_FOUND_MESSAGE = "Оголошення не знайдено.";

export async function createAd(
  _previousState: AdActionState,
  formData: FormData,
): Promise<AdActionState> {
  const values = readFormValues(formData);
  let adId: string;

  try {
    const session = await getServerSession();
    if (!session) {
      return { message: "Увійдіть, щоб створити оголошення.", values };
    }

    const validation = validateAdInput(values);
    if (!validation.success) {
      return { message: "Перевірте заповнені поля.", errors: validation.errors, values };
    }

    adId = (await adRepository.create(session.user.id, validation.data)).id;
  } catch (error) {
    console.error("Failed to create ad", error);
    return { message: "Не вдалося зберегти оголошення. Спробуйте ще раз.", values };
  }

  revalidatePath("/ads");
  redirect(`/ads/${adId}`);
}

export async function updateAd(
  _previousState: AdActionState,
  formData: FormData,
): Promise<AdActionState> {
  const values = readFormValues(formData);
  const id = readString(formData, "id");

  try {
    const session = await getServerSession();
    if (!session) {
      return { message: "Увійдіть, щоб редагувати оголошення.", values };
    }

    const ad = await adRepository.findById(id);
    if (!ad) {
      return { message: NOT_FOUND_MESSAGE, values };
    }
    if (!isAdOwner(ad, session.user.id)) {
      return { message: "Ви можете редагувати лише власні оголошення.", values };
    }

    const validation = validateAdInput(values);
    if (!validation.success) {
      return { message: "Перевірте заповнені поля.", errors: validation.errors, values };
    }

    await adRepository.update(id, session.user.id, validation.data);
  } catch (error) {
    if (error instanceof AdNotFoundError) {
      return { message: NOT_FOUND_MESSAGE, values };
    }
    console.error("Failed to update ad", error);
    return { message: "Не вдалося зберегти зміни. Спробуйте ще раз.", values };
  }

  revalidatePath("/ads");
  revalidatePath(`/ads/${id}`);
  redirect(`/ads/${id}`);
}

export async function deleteAd(
  _previousState: AdActionState,
  formData: FormData,
): Promise<AdActionState> {
  const id = readString(formData, "id");

  try {
    const session = await getServerSession();
    if (!session) {
      return { message: "Увійдіть, щоб видалити оголошення." };
    }

    const ad = await adRepository.findById(id);
    if (!ad) {
      return { message: NOT_FOUND_MESSAGE };
    }
    if (!isAdOwner(ad, session.user.id)) {
      return { message: "Ви можете видаляти лише власні оголошення." };
    }

    await adRepository.delete(id, session.user.id);
  } catch (error) {
    if (error instanceof AdNotFoundError) {
      return { message: NOT_FOUND_MESSAGE };
    }
    console.error("Failed to delete ad", error);
    return { message: "Не вдалося видалити оголошення. Спробуйте ще раз." };
  }

  revalidatePath("/ads");
  redirect("/ads");
}

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function readFormValues(formData: FormData): AdFormValues {
  return {
    type: readString(formData, "type"),
    title: readString(formData, "title"),
    description: readString(formData, "description"),
    category: readString(formData, "category"),
    city: readString(formData, "city"),
    place: readString(formData, "place"),
    eventDate: readString(formData, "eventDate"),
  };
}
