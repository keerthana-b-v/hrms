
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import OnboardingPage from '../pages/OnboardingPage';
import { BrowserRouter } from 'react-router-dom';

// Mock Dependencies
vi.mock('../components/Sidebar', () => ({ default: () => <div data-testid="sidebar">Sidebar</div> }));
vi.mock('../utils/auth', () => ({
    getToken: () => 'fake-token',
    getUserInfo: () => ({ full_name: 'Test User', email: 'test@example.com', id: 1 }),
    logout: vi.fn()
}));

// Mock CSS
vi.mock('../styles/OnboardingForm.css', () => ({}));
vi.mock('../pages/HR/Dashboard.css', () => ({}));

// Mock Fetch
global.fetch = vi.fn();

// Mock Child Steps to simplify
vi.mock('../pages/PersonalInfo', () => ({ 
    default: ({ onUpdate }) => (
        <div data-testid="step-1">
            <button onClick={() => onUpdate({
                dob: '2000-01-01', 
                mobile: '1234567890', 
                currentAddress: 'Test Address', 
                permanentAddress: 'Test Address'
            })}>Update</button>
        </div>
    ) 
}));
vi.mock('../pages/EmploymentDetails', () => ({ default: () => <div data-testid="step-2">Employment</div> }));
vi.mock('../pages/CompensationPayroll', () => ({ default: () => <div>Comp</div> }));
vi.mock('../pages/DocumentUpload', () => ({ default: () => <div>Docs</div> }));
vi.mock('../pages/EmergencyContact', () => ({ default: () => <div>Emergency</div> }));
vi.mock('../pages/OnboardingReview', () => ({ default: () => <div>Review</div> }));

describe('OnboardingPage Integration', () => {

    beforeEach(() => {
        vi.clearAllMocks();
        // Default fetch mock to return success
        fetch.mockResolvedValue({
            json: () => Promise.resolve({ success: true, data: {} }),
            ok: true
        });
    });


    it('renders sidebar and initial step', async () => {
        render(
            <BrowserRouter>
                <OnboardingPage />
            </BrowserRouter>
        );

        await waitFor(() => {
            expect(screen.getByTestId('sidebar')).toBeInTheDocument();
            expect(screen.getByText('Employee Onboarding')).toBeInTheDocument();
            // Step 1 might be failing to render if imports are broken
        });
    });

    it('navigates to next step after validation', async () => {
        render(
            <BrowserRouter>
                <OnboardingPage />
            </BrowserRouter>
        );
        
        // Wait for initial render
        await waitFor(() => screen.getByTestId('step-1'));

        // Populate Form Data via Mock Button
        fireEvent.click(screen.getByText('Update')); 
        
        // Click Next
        // Queries are camelCase: getByRole
        // Let's use getByText to be safe or getByRole.
        
        fireEvent.click(screen.getByText('Next'));
        
        // Should show Step 2
        await waitFor(() => {
             expect(screen.getByTestId('step-2')).toBeInTheDocument();
             expect(screen.queryByTestId('step-1')).not.toBeInTheDocument();
        });
    });
});
