import StockSection from '@/features/medicine-stock/components/organisms/StockSection';

function StockPage() {
	return (
		<div className='min-w-0 w-full'>
			<header className='page-header'>
				<h1 className='page-heading'>Stock</h1>
				<p className='page-subheading'>How many doses you still have at home.</p>
			</header>
			<StockSection />
		</div>
	);
}

export default StockPage;
