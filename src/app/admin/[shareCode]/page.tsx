import { ResultForm } from "@/app/admin/_components/result-form";

export default async function AdminEditPage({ params }: PageProps<"/admin/[shareCode]">) {
  const { shareCode } = await params;
  return <ResultForm shareCode={shareCode} />;
}
