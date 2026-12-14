import { notFound } from "next/navigation";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

import OrderNavigation from "@/components/admin/order/OrderNavigation";
import OrderHeader from "@/components/admin/order/OrderHeader";
import ProjectCard from "@/components/admin/order/ProjectCard";
import PhotosCard from "@/components/admin/order/PhotosCard";
import DocumentsCard from "@/components/admin/order/DocumentsCard";
import ProcessingCard from "@/components/admin/order/ProcessingCard";
import EstimateCard from "@/components/admin/order/EstimateCard";
import SourceCard from "@/components/admin/order/SourceCard";
import AiEstimateActionCard from "@/components/admin/order/ai-estimate/AiEstimateCard";
import SystemCard from "@/components/admin/order/SystemCard";
import DangerZone from "@/components/admin/order/DangerZone";

import AdminOrderEditor from "@/components/admin/order/editor/AdminOrderEditor";
import AdminFileUpload from "@/components/admin/order/upload/AdminFileUpload";

import { requireAdmin } from "@/lib/auth/admin";
import { getAdminOrder } from "@/lib/server/admin/orders/get-order";
import { getOrderNavigation } from "@/lib/server/admin/orders/get-order-navigation";
import { getOrderAttachments } from "@/lib/server/admin/orders/attachments/get-order-attachments";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AdminOrderPage({ params }: PageProps) {
  const session = await requireAdmin();

  const { id } = await params;

  const order = await getAdminOrder(id, session.id);

  if (!order) {
    notFound();
  }

  const { previousOrderId, nextOrderId } = await getOrderNavigation(
    id,
    session.id,
  );

  const {
    photos,
    documents,
    loadError: attachmentsError,
  } = await getOrderAttachments(order.id, session.id, session.expiresAt);

  return (
    <>
      <Header />

      <main className="bg-slate-50">
        <section className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <OrderNavigation
            previousOrderId={previousOrderId}
            nextOrderId={nextOrderId}
          />

          <OrderHeader
            customerName={order.customer_name}
            createdAt={order.created_at}
            status={order.status}
          />

          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            <div className="min-w-0 space-y-8 lg:col-span-2">
              <ProjectCard
                subject={order.subject}
                description={order.description}
                tradeType={order.trade_type}
              />

              <PhotosCard
                orderId={order.id}
                photos={photos}
                attachmentsError={attachmentsError}
              />

              <DocumentsCard
                orderId={order.id}
                documents={documents}
                attachmentsError={attachmentsError}
              />

              <AdminFileUpload orderId={order.id} />
            </div>

            <div className="min-w-0 space-y-8">
              <AdminOrderEditor
                orderId={order.id}
                initialStatus={order.status}
                initialManualEstimateMin={order.manual_estimate_min}
                initialManualEstimateMax={order.manual_estimate_max}
                initialCustomerName={order.customer_name}
                initialCustomerEmail={order.customer_email}
                initialCustomerPhone={order.customer_phone}
                initialCustomerPlz={order.customer_plz}
                initialCustomerLocation={order.customer_location}
                initialSubject={order.subject}
                initialDescription={order.description}
                initialAdminNotes={order.admin_notes}
              />

              <SourceCard source={order.source} />

              <ProcessingCard
                status={order.status}
                intakeStatus={order.intake_status}
                photoCount={photos.length}
                expectedImageCount={order.expected_image_count}
                documentCount={documents.length}
                requiresManualEstimate={order.requires_manual_estimate}
                aiEstimateStale={order.ai_estimate_stale}
                manualEstimateReason={order.manual_estimate_reason}
              />

              <AiEstimateActionCard orderId={id} />

              <EstimateCard
                aiEstimateStale={order.ai_estimate_stale}
                aiEstimateMin={order.ai_estimate_min}
                aiEstimateMax={order.ai_estimate_max}
                manualEstimateMin={order.manual_estimate_min}
                manualEstimateMax={order.manual_estimate_max}
                aiConfidence={order.ai_confidence}
              />

              <SystemCard
                orderId={order.id}
                createdAt={order.created_at}
                updatedAt={order.updated_at}
              />

              <DangerZone orderId={order.id} />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
