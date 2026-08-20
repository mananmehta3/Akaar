import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PhoneFrame from './components/layout/PhoneFrame';
import { AppShell } from './components/layout/TabLayouts';
import { RequireAuth, RequireRole } from './components/layout/Guards';

import Login from './screens/auth/Login';

import Home from './screens/seeker/Home';
import Discover from './screens/seeker/Discover';
import Orders from './screens/seeker/Orders';
import Messages from './screens/seeker/Messages';
import Profile from './screens/seeker/Profile';
import Upload from './screens/seeker/Upload';
import MyDesigns from './screens/seeker/MyDesigns';
import DesignDetail from './screens/seeker/DesignDetail';
import InstantMatch from './screens/seeker/InstantMatch';
import PrinterResults from './screens/seeker/PrinterResults';
import PrinterDetail from './screens/seeker/PrinterDetail';
import Checkout from './screens/seeker/Checkout';
import OrderTracking from './screens/seeker/OrderTracking';

import PartnerLanding from './screens/partner/PartnerLanding';
import PrinterRegistration from './screens/partner/PrinterRegistration';
import EarningsEstimate from './screens/partner/EarningsEstimate';
import PartnerDashboard from './screens/partner/PartnerDashboard';
import PartnerJobs from './screens/partner/PartnerJobs';
import JobDetail from './screens/partner/JobDetail';
import PartnerMessages from './screens/partner/PartnerMessages';
import PartnerPrinters from './screens/partner/PartnerPrinters';
import PartnerEarnings from './screens/partner/PartnerEarnings';
import PartnerProfile from './screens/partner/PartnerProfile';

import Chat from './screens/shared/Chat';

export default function App() {
  return (
    <BrowserRouter>
      <PhoneFrame>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<RequireAuth />}>
            <Route element={<AppShell />}>
              <Route element={<RequireRole role="customer" />}>
                <Route path="/" element={<Home />} />
                <Route path="/discover" element={<Discover />} />
                <Route path="/orders" element={<Orders />} />
                <Route path="/messages" element={<Messages />} />
                <Route path="/profile" element={<Profile />} />

                <Route path="/upload" element={<Upload />} />
                <Route path="/my-designs" element={<MyDesigns />} />
                <Route path="/design/:designId" element={<DesignDetail />} />
                <Route path="/instant-match" element={<InstantMatch />} />
                <Route path="/printers" element={<PrinterResults />} />
                <Route path="/printers/:printerId" element={<PrinterDetail />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/order/:orderId" element={<OrderTracking />} />
              </Route>

              <Route element={<RequireRole role="seller" />}>
                <Route path="/partner" element={<PartnerDashboard />} />
                <Route path="/partner/jobs" element={<PartnerJobs />} />
                <Route path="/partner/messages" element={<PartnerMessages />} />
                <Route path="/partner/earnings" element={<PartnerEarnings />} />
                <Route path="/partner/profile" element={<PartnerProfile />} />

                <Route path="/partner/landing" element={<PartnerLanding />} />
                <Route path="/partner/register" element={<PrinterRegistration />} />
                <Route path="/partner/earnings-estimate" element={<EarningsEstimate />} />
                <Route path="/partner/printers" element={<PartnerPrinters />} />
                <Route path="/partner/jobs/:orderId" element={<JobDetail />} />
              </Route>

              <Route path="/chat/:orderId" element={<Chat />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PhoneFrame>
    </BrowserRouter>
  );
}
