import { after } from "next/server";

import { generateOrderThumbnails } from "@/lib/server/orders/thumbnails/generate-order-thumbnails";
export function scheduleThumbnailGeneration(orderId: string) {
  after(async () => {
    try {
      const result = await generateOrderThumbnails(orderId);

      console.log("Order thumbnails generated:", {
        orderId,
        ...result,
      });
    } catch (error) {
      console.error("Background thumbnail generation failed:", {
        orderId,
        error,
      });
    }
  });
}
