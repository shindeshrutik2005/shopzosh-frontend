
import * as React from 'react';
import { useLocation } from 'react-router-dom';

import Box from '@mui/material/Box';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Button from '@mui/material/Button';
import { useDispatch, useSelector } from 'react-redux';
import { useRef } from 'react';
import { login as loginAction } from '../../../Redux/Auth/Action';

import OrderSummary from './OrderSummary';
import DeliveryAddressForm from './DeliveryAddressForm';
import { Button as MuiButton, TextField } from '@mui/material';


const steps = [
    'Login',
    'Add Delivery Address',
    'Order Summary',
    'Payment'
];
const compactStepLabels = ['Login', 'Address', 'Summary', 'Payment'];

export default function Checkout() {

    const location = useLocation();
    const querySearch = new URLSearchParams(location.search);
    const requestedStep = Number(querySearch.get("step") || 1);
    const step = Number.isSafeInteger(requestedStep) && requestedStep >= 1 && requestedStep <= steps.length
        ? requestedStep
        : 1;

    const dispatch = useDispatch();
    const auth = useSelector((state) => state.auth || {});
    const hasJwt = Boolean(
        auth.jwt
        || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')),
    );
    const [activeStep, setActiveStep] = React.useState(hasJwt ? step - 1 : 0);
    const previousStep = useRef(step);
    const [login, setLogin] = React.useState({ email: '', password: '' });
    const [loginError, setLoginError] = React.useState('');
    const handleLoginContinue = async (event) => {
        event.preventDefault();
        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(login.email);
        if (!emailValid) { setLoginError('Enter a valid email address.'); return; }
        if (login.password.length < 6) { setLoginError('Password must be at least 6 characters.'); return; }
        setLoginError('');
        const result = await dispatch(loginAction({ email: login.email.trim(), password: login.password }));
        if (result?.success) {
            setLogin({ email: login.email, password: '' });
            setActiveStep(1);
        } else {
            setLoginError(result?.error || 'Unable to sign in.');
        }
    };

    React.useEffect(() => {
        if (!hasJwt) {
            setActiveStep(0);
        } else if (previousStep.current !== step) {
            setActiveStep(step - 1);
        }
        previousStep.current = step;
    }, [hasJwt, step]);

    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
    };

    return (
        <div className='min-w-0 px-4 sm:px-8 lg:px-20'>

            <Box sx={{ width: '100%', minWidth: 0 }}>

                <div className="w-full min-w-0">
                    <Stepper
                        activeStep={activeStep}
                        sx={{
                            width: '100%',
                            minWidth: 0,
                            '& .MuiStep-root': { minWidth: 0, px: { xs: 0.25, sm: 1 } },
                            '& .MuiStepLabel-root': { minWidth: 0 },
                            '& .MuiStepLabel-label': {
                                fontSize: { xs: '0.6875rem', sm: '0.875rem' },
                                lineHeight: 1.2,
                                overflowWrap: 'anywhere',
                            },
                            '& .MuiStepLabel-iconContainer': { pr: { xs: 0.5, sm: 1 } },
                        }}
                    >
                        {steps.map((label, index) => {
                            return (
                                <Step key={label}>
                                    <StepLabel aria-label={label}>
                                        <span aria-hidden="true" className="sm:hidden">{compactStepLabels[index]}</span>
                                        <span aria-hidden="true" className="hidden sm:inline">{label}</span>
                                    </StepLabel>
                                </Step>
                            );
                        })}
                    </Stepper>
                </div>

                <React.Fragment>

                    <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>

                        <Button
                            color="inherit"
                            disabled={activeStep === 0}
                            onClick={handleBack}
                            sx={{ mr: 1 }}
                        >
                            Back
                        </Button>

                    </Box>

                    <div className='mt-10'>
                        {activeStep === 0 && (
                            <div className="mx-auto max-w-md rounded-lg border p-4 sm:p-6">
                                <h1 className="text-xl font-bold">Sign in for checkout</h1>
                                {hasJwt ? (
                                    <>
                                        <p className="mt-2 text-sm text-gray-600">
                                            Signed in{auth.user?.email ? ` as ${auth.user.email}` : ''}.
                                        </p>
                                        <MuiButton variant="contained" onClick={() => setActiveStep(1)} sx={{ mt: 3, bgcolor: '#9155fd' }}>
                                            Continue
                                        </MuiButton>
                                    </>
                                ) : (
                                    <form onSubmit={handleLoginContinue} className="mt-5 space-y-4">
                                        <p className="text-sm text-gray-600">Sign in with your ShopZosh account to continue.</p>
                                        <TextField fullWidth required label="Email" type="email" autoComplete="email" value={login.email} onChange={(event) => setLogin({ ...login, email: event.target.value })} />
                                        <TextField fullWidth required label="Password" type="password" autoComplete="current-password" value={login.password} onChange={(event) => setLogin({ ...login, password: event.target.value })} />
                                        {(loginError || auth.error) && <p role="alert" className="text-sm font-medium text-red-600">{loginError || auth.error}</p>}
                                        <MuiButton type="submit" disabled={auth.isLoading} variant="contained" sx={{ bgcolor: '#9155fd' }}>
                                            {auth.isLoading ? 'Signing in...' : 'Continue'}
                                        </MuiButton>
                                    </form>
                                )}
                            </div>
                        )}
                        {activeStep === 1 && <DeliveryAddressForm />}
                        {activeStep === 2 && <OrderSummary />}
                        {activeStep === 3 && (
                            querySearch.get("order_id")
                                ? <OrderSummary />
                                : (
                                    <div className="mx-auto max-w-md rounded-lg border p-8 text-center">
                                        <h1 className="text-xl font-bold">Payment</h1>
                                        <p className="mt-3 text-gray-600">Create an order before starting payment.</p>
                                    </div>
                                )
                        )}
                    </div>

                </React.Fragment>

            </Box>

        </div>
    );
}
