import WalletWithdrawDetail from "@/app/[locale]/components/appComponents/sellerMyAccount/WalletWithdrawDetail";

//---------function for product detail component ----------
export default async function WalletDetail({ params }) {
  const slug = (await params).slug;

  return (
    <div>
      <WalletWithdrawDetail slug={slug} />
    </div>
  );
}
