import ProductsOverview from '../../../components/ProductsOverview';

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ list: string }>;
}) {
  const resolvedParams = await params;

  return <ProductsOverview list={resolvedParams.list} />;
}
