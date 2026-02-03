import RecentDeleteDetails from "@/app/[locale]/components/appComponents/seller/recentDeletedProduct/RecentDeleteDetails";

//---------function for Chat component ----------
export default async function RecentDeleteProductDetail({ params }) {
  const slug = params?.slug || null;

  return (
    <div className="mt-8 sm:mt-[-10px]">
      <RecentDeleteDetails slug={slug} />
    </div>
  );
}
