import MyAccountSeller from "@/app/[locale]/components/appComponents/sellerMyAccount/MyAccountSeller";

export default function page({ params }) {
  const slug = params?.id || null;
  return <MyAccountSeller defaultTab={slug} />;
}
