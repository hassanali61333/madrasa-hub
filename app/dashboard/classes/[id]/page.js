import Students from "@/components/Students";

export default async function ClassPage({ params }) {
  const { id } = await params;
  return <Students key={id} fixedClassId={id} />;
}
