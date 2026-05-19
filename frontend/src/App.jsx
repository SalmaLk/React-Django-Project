import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyAccount from './pages/VerifyAccount';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Offers from './pages/Offers';
import OfferDetail from './pages/OfferDetail';
import Candidatures from './pages/Candidatures';
import MyInternship from './pages/MyInternship';
import Profile from './pages/Profile';
import Evaluations from './pages/Evaluations';
import Absences from './pages/Absences';
import Favoris from './pages/Favoris';

// Entreprise Pages
import ProfileEntreprise from './pages/entreprise/ProfileEntreprise';
import MesOffres from './pages/entreprise/MesOffres';
import CreerOffre from './pages/entreprise/CreerOffre';
import CandidaturesOffre from './pages/entreprise/CandidaturesOffre';
import EntrepriseConventions from './pages/entreprise/Conventions';
import EntrepriseEvaluations from './pages/entreprise/Evaluations';
import MesStagiaires from './pages/entreprise/MesStagiaires';
import EntrepriseAbsences from './pages/entreprise/Absences';
import EditOffre from './pages/entreprise/EditOffre';
import GestionCandidatures from './pages/entreprise/GestionCandidatures';




// Chef de Département Pages
import ConventionsValidation from './pages/chef/ConventionsValidation';
import ChefRapports from './pages/chef/Rapports';
import Analytics from './pages/chef/Analytics';
import AbsencesChef from './pages/chef/AbsencesChef';
import StagiairesChef from './pages/chef/StagiairesChef';
import GuideAdmin from './pages/chef/GuideAdmin';

// Admin Pages
import ChefManagement from './pages/admin/ChefManagement';
import UserManagement from './pages/admin/UserManagement';
import OfferModeration from './pages/admin/OfferModeration';
import AdminAnalytics from './pages/admin/Analytics';
import AdminEvaluations from './pages/admin/Evaluations';
import AdminLogs from './pages/admin/Logs';

// Shared Pages
import Settings from './pages/Settings';
import Help from './pages/Help';
import Notifications from './pages/Notifications';

// Error Handling
import ErrorToast from './components/common/ErrorToast';
import { errorBus } from './utils/errorBus';

import useLayoutStore from './store/layoutStore';
import LandingPage from './pages/LandingPage';

function App() {
  const [globalError, setGlobalError] = useState(null);
  const isDarkMode = useLayoutStore((state) => state.isDarkMode);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const unsubscribe = errorBus.subscribe((error) => {
      setGlobalError(error);
    });
    return unsubscribe;
  }, []);

  return (
    <>
      <Routes>
        {/* Public / Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-account" element={<VerifyAccount />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>

        {/* Private / Dashboard Routes */}
        <Route element={<DashboardLayout />}>
          <Route path="/espace" element={<Dashboard />} />
          <Route path="/espace/profil" element={<Profile />} />
          <Route path="/espace/offres" element={<Offers />} />
          <Route path="/espace/offres/:id" element={<OfferDetail />} />
          <Route path="/espace/candidatures" element={<Candidatures />} />
          <Route path="/espace/mon-stage" element={<MyInternship />} />
          <Route path="/espace/evaluations" element={<Evaluations />} />
          <Route path="/espace/absences" element={<Absences />} />
          <Route path="/espace/favoris" element={<Favoris />} />
          <Route path="/espace/settings" element={<Settings />} />
          <Route path="/espace/help" element={<Help />} />
          <Route path="/espace/notifications" element={<Notifications />} />

          {/* Entreprise Routes */}
          <Route path="/espace/entreprise/profil" element={<ProfileEntreprise />} />
          <Route path="/espace/entreprise/offres" element={<MesOffres />} />
          <Route path="/espace/entreprise/creer-offre" element={<CreerOffre />} />
          <Route path="/espace/entreprise/offres/:id/edit" element={<EditOffre />} />
          <Route path="/espace/entreprise/candidatures" element={<GestionCandidatures />} />
          <Route path="/espace/entreprise/offres/:id/candidatures" element={<CandidaturesOffre />} />


          <Route path="/espace/entreprise/password" element={<Settings />} />
          <Route path="/espace/entreprise/absences" element={<EntrepriseAbsences />} />
          <Route path="/espace/entreprise/conventions" element={<EntrepriseConventions />} />
          <Route path="/espace/entreprise/evaluations" element={<EntrepriseEvaluations />} />
          <Route path="/espace/entreprise/mes-stagiaires" element={<MesStagiaires />} />

          
          {/* Chef de Département Routes */}
          <Route path="/espace/chef/conventions" element={<ConventionsValidation />} />
          <Route path="/espace/chef/rapports" element={<ChefRapports />} />
          <Route path="/espace/chef/absences" element={<AbsencesChef />} />
          <Route path="/espace/chef/analytics" element={<Analytics />} />
          <Route path="/espace/chef/stagiaires" element={<StagiairesChef />} />
          <Route path="/espace/chef/guide" element={<GuideAdmin />} />

          {/* Admin Routes */}
          <Route path="/espace/admin/chefs" element={<ChefManagement />} />
          <Route path="/espace/admin/utilisateurs" element={<UserManagement />} />
          <Route path="/espace/admin/offres" element={<OfferModeration />} />
          <Route path="/espace/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/espace/admin/evaluations" element={<AdminEvaluations />} />
          <Route path="/espace/admin/logs" element={<AdminLogs />} />
        </Route>

        {/* Landing page */}
        <Route path="/" element={<LandingPage />} />
        <Route path="*" element={<Navigate to="/espace" replace />} />
      </Routes>

      <ErrorToast 
        error={globalError} 
        onClose={() => setGlobalError(null)} 
      />
    </>
  );
}

export default App;
