"use client";

import { useActionState } from "react";
import { deleteAd, type AdActionState } from "@/actions/ad-actions";
import { Alert } from "@/components/ui/alert";
import { styles } from "@/components/ui/styles";

const initialState: AdActionState = {};

export default function DeleteAdForm({ adId }: { adId: string }) {
  const [state, formAction, pending] = useActionState(deleteAd, initialState);

  return (
    <form
      action={formAction}
      className="space-y-2"
      onSubmit={(event) => {
        if (!window.confirm("Видалити це оголошення? Дію не можна скасувати.")) {
          event.preventDefault();
        }
      }}
    >
      <input name="id" type="hidden" value={adId} />
      <button className={styles.buttonDanger} disabled={pending} type="submit">
        {pending ? "Видалення…" : "Видалити"}
      </button>
      <Alert message={state.message} />
    </form>
  );
}
