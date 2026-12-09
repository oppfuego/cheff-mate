import Checkout from '@/components/widgets/checkout/Checkout';
import React, { Suspense } from 'react';

const Page = () => {
    return (
        // Checkout reads the query string; Suspense lets the page shell stay static
        <Suspense fallback={null}>
            <Checkout/>
        </Suspense>
    );
};

export default Page;