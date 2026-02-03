import ChatPage from "@/app/[locale]/components/appComponents/ChatPage";

//---------function for Chat component ----------
export default async function Chat({ params }) {
  const slug = params?.slug || null;

  return (
    <div className="mt-[-10px] mb-[-20px]">
      <ChatPage slug={slug} />
    </div>
  );
}
