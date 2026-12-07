import React, { useState } from 'react'
import { Button, TextField } from '@mui/material'
import AddressCard from '../AddressCard/AddressCard'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { createOrder } from '../../../State/Order/Action'

const EMPTY_ADDRESS = {
    firstName: '',
    lastName: '',
    streetAddress: '',
    city: '',
    state: '',
    zipCode: '',
    mobile: '',
};

const DeliveryAddressForm = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const auth = useSelector((state) => state.auth || {});
    const orderState = useSelector((state) => state.order || {});
    const [savedAddressId, setSavedAddressId] = useState(null);
    const [submitError, setSubmitError] = useState('');
    const [form, setForm] = useState(EMPTY_ADDRESS);
    const hasJwt = Boolean(
        auth.jwt
        || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')),
    );

    const updateField = (field, value) => {
        setSavedAddressId(null);
        setSubmitError('');
        setForm((current) => ({ ...current, [field]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const address = {
            firstName: form.firstName.trim(),
            lastName: form.lastName.trim(),
            streetAddress: form.streetAddress.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
            zipCode: form.zipCode.trim(),
            mobile: form.mobile.trim()
        };

        if (!/^\d{10}$/.test(address.mobile)) {
            setSubmitError('Enter a valid 10-digit mobile number.');
            return;
        }
        if (!/^\d{6}$/.test(address.zipCode)) {
            setSubmitError('Enter a valid 6-digit PIN code.');
            return;
        }
        if (!hasJwt) {
            setSubmitError('Checkout requires a backend-authenticated account. Demo sign-in does not provide a JWT.');
            return;
        }

        setSubmitError('');
        const result = await dispatch(createOrder({
            address: savedAddressId ? undefined : address,
            addressId: savedAddressId || undefined,
        }));

        if (result?.success && result.data?.id !== undefined && result.data?.id !== null) {
            navigate(`/checkout?step=3&order_id=${encodeURIComponent(result.data.id)}`);
        } else {
            if (result?.addressId) setSavedAddressId(result.addressId);
            setSubmitError(result?.error || 'The backend did not return an order ID.');
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

            {/* Left Side */}
            <div className="lg:col-span-5">
                <div className="border rounded-md shadow-md">
                    <div className="p-5 py-7 border-b cursor-pointer">
                        <AddressCard />
                        <div className="mt-4 rounded-md border bg-gray-50 p-4 text-sm text-gray-700">
                            <p className="font-semibold">Live address preview</p>
                            <p>{form.firstName} {form.lastName}</p>
                            <p>{form.streetAddress}</p>
                            <p>{form.city} {form.state} {form.zipCode}</p>
                            <p>{form.mobile}</p>
                        </div>

                        <Button
                            sx={{ mt: 2, bgcolor: "RGB(145 85 253)" }}
                            size="large"
                            variant="contained"
                            type="submit"
                            form="delivery-address-form"
                            disabled={orderState.loading}
                        >
                            Deliver Here
                        </Button>
                    </div>
                </div>
            </div>

            {/* Right Side */}
            <div className="lg:col-span-7 w-full">
                <div className="border rounded-md shadow-md p-10 w-full">

                   <form
                       id="delivery-address-form"
                       onSubmit={handleSubmit}
                   >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-10">

                            <TextField required id="firstName" name="firstName" label="First Name" fullWidth value={form.firstName} onChange={(e) => updateField('firstName', e.target.value)} />
                            <TextField required id="lastName" name="lastName" label="Last Name" fullWidth value={form.lastName} onChange={(e) => updateField('lastName', e.target.value)} />

                            <div className="sm:col-span-2">
                                <TextField required id="address" name="address" label="Address" fullWidth multiline rows={4} value={form.streetAddress} onChange={(e) => updateField('streetAddress', e.target.value)} />
                            </div>

                            <TextField required id="city" name="city" label="city" fullWidth value={form.city} onChange={(e) => updateField('city', e.target.value)} />
                            <TextField required id="state" name="state" label="State/Province/Region" fullWidth value={form.state} onChange={(e) => updateField('state', e.target.value)} />
                            <TextField required id="zip" name="zip" label="Zip / Postal code" fullWidth value={form.zipCode} onChange={(e) => updateField('zipCode', e.target.value)} />
                            <TextField required id="phoneNumber" name="phoneNumber" label="Phone Number" fullWidth value={form.mobile} onChange={(e) => updateField('mobile', e.target.value)} />

                            <div className="sm:col-span-2">
                                {submitError && (
                                    <p className="mb-4 text-sm text-red-600" role="alert">
                                        {submitError}
                                    </p>
                                )}
                                <Button sx={{ bgcolor: "RGB(145 85 253)" }} size="large" variant="contained" type="submit" disabled={orderState.loading}>
                                    {orderState.loading ? 'Creating order...' : 'Deliver Here'}
                                </Button>
                            </div>

                        </div>
                    </form>

                </div>
            </div>

        </div>
    )
}

export default DeliveryAddressForm
