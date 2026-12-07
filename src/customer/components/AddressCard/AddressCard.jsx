import React from 'react'

const AdressCard = ({ address }) => {
    if (!address) {
        return <div className="text-sm text-gray-500">No saved delivery address. Enter an address in the form.</div>;
    }

    const fullName = [address.firstName, address.lastName]
        .filter((part) => typeof part === 'string' && part.trim())
        .join(' ');
    const addressLine = [
        address.streetAddress,
        address.city,
        address.state,
        address.zipCode,
    ].filter((part) => typeof part === 'string' && part.trim()).join(', ');

    return (
        <div>
            <div className='space-y-3'>
                {fullName && <p className='font-semibold'>{fullName}</p>}
                {addressLine && <p>{addressLine}</p>}
                <div className='space-y-1'>
                    <p className='font-semibold'>Phone Number</p>
                    <p>{address.mobile || 'Not provided'}</p>
                </div>
            </div>
        </div>
    )
}

export default AdressCard