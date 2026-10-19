import ProductDetails from '../../../../components/ProductDetails';

export default async function SingleProduct({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;

  return <ProductDetails PID={resolvedParams.id} />;
}
