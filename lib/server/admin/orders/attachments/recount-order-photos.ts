import type { SupabaseClient } from "@supabase/supabase-js";

type RecountOrderPhotosResult =
  | {
      ok: true;
      imageCount: number;
    }
  | {
      ok: false;
      status: 404 | 500;
      error: string;
    };

export async function recountOrderPhotos(
  adminClient: SupabaseClient,
  orderId: string,
): Promise<RecountOrderPhotosResult> {
  const { count, error: countError } = await adminClient
    .from("attachments")
    .select("id", {
      count: "exact",
      head: true,
    })
    .eq("order_id", orderId)
    .eq("attachment_type", "photo");

  if (countError) {
    console.error("Photo recount failed:", countError);

    return {
      ok: false,
      status: 500,
      error: "Die Fotoanzahl konnte nicht ermittelt werden.",
    };
  }

  const imageCount = count ?? 0;

  const { data: order, error: updateError } = await adminClient
    .from("orders")
    .update({
      image_count: imageCount,
    })
    .eq("id", orderId)
    .select("id")
    .maybeSingle();

  if (updateError) {
    console.error("Photo recount update failed:", updateError);

    return {
      ok: false,
      status: 500,
      error: "Die Fotoanzahl konnte nicht aktualisiert werden.",
    };
  }

  if (!order) {
    return {
      ok: false,
      status: 404,
      error: "Auftrag nicht gefunden.",
    };
  }

  return {
    ok: true,
    imageCount,
  };
}
