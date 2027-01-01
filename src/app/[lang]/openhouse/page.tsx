import React from 'react';
import OpenHouseForm from '@/components/OpenHouseForm';

export default function OpenHousePage() {
    return (
        <div className="min-h-screen pt-24 bg-transparent text-white">
            {/* Komponenten kommer nu ärva översättningarna från layoutens provider */}
            <OpenHouseForm />
        </div>
    );
}