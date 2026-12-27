import InstallApp from './InstallApp';
import { Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import HomePage from './pages/Home/Home.page';
import Header from './components/ui/header/navbar';
import PrivateRoute from './utils/PrivateRoute';
import ErrorPage from './utils/ErrorPage';
import TestsPage from './pages/Tests/TestsList.page';
import TestAddPage from './pages/Tests/TestAdd.page';
import SchoolClassPage from './pages/SchoolClass/SchoolClass.page';
import { SignInPage } from './pages/auth/signin.page';
import { SignUpPage } from './pages/auth/signup.page';
import AddSchoolClassPage from './pages/SchoolClass/AddSchoolClass.page';
import SchoolClasseDetailsPage from './pages/SchoolClass/SchoolClassDetails.page';
import EditSchoolClassPage from './pages/SchoolClass/EditSchoolClass.page';
import SkillListPage from './pages/skill/SkillList.page';
import SkillEditPage from './pages/skill/SkillEdit.page';
import StudentsAddPage from './pages/students/studentsAdd.page';
import StudentDetailsPage, { StudentResults } from './pages/students/studentDetails.page';
import TestDetailsPage from './pages/Tests/TestDetails.page';
import TestEditPage from './pages/Tests/TestEdit.page';
import SkillAddPage from './pages/skill/SkillAdd.page';
import StudentEditPage from './pages/students/StudentEdit.page';
import ProfileDetailsPage from './pages/profile/profileDetails.page';
import ProfileEditPage from './pages/profile/profileEdit.page';
import AdminAddNotifPage from './pages/admin/adminAddNotif.page';
import MainContainer from './components/ui/MainContainer';
import BottomNav from './components/ui/footer/BottomNav';
import { ToastProvider } from './contexts/ToastContext';

import { useAuthStore } from './hooks/useAuthStore';
import { TeacherQuizzes, StudentQuizzes, StudentProfile } from './Quiz';

import StudentAccounts from './StudentAccounts';
function App() {
  const user = useAuthStore((state) => state.user);

  return (
    <>
      <Header />
      <ToastProvider>
        <MainContainer>
          {user?.role === 'ADMIN' ? (
            <Routes>
              <Route path="/admin" element={<AdminAddNotifPage />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          ) : user?.role === 'STUDENT' ? (
            <Routes key={user.id}>
              <Route path="/qcm" element={<StudentQuizzes />} />
              <Route path="/resultats" element={<StudentResults />} />
              <Route path="/profile" element={<StudentProfile />} />
              <Route path="*" element={<Navigate to="/qcm" replace />} />
            </Routes>
          ) : (
            <Routes>
              <Route element={<PrivateRoute />}>
                <Route path="/acces-eleves" element={<StudentAccounts />} />
                <Route path="/qcm" element={<TeacherQuizzes />} />
                <Route path="/tests" element={<TestsPage />} />
                <Route path="/tests/new" element={<TestAddPage />} />
                <Route path="/tests/:id" element={<TestDetailsPage />} />
                <Route path="/tests/:id/edit" element={<TestEditPage />} />

                <Route path="/forms" element={<SchoolClassPage />} />
                <Route path="/forms/new" element={<AddSchoolClassPage />} />
                <Route path="/forms/:id" element={<SchoolClasseDetailsPage />} />
                <Route path="/forms/:id/edit" element={<EditSchoolClassPage />} />

                <Route path="/forms/:id/add-students" element={<StudentsAddPage />} />

                <Route path="/skills" element={<SkillListPage />} />
                <Route path="/skills/new" element={<SkillAddPage />} />
                <Route path="/skills/:id" element={<SkillEditPage />} />

                <Route path="/student/:id" element={<StudentDetailsPage />} />
                <Route path="/student/:id/edit" element={<StudentEditPage />} />

                <Route path="/profile" element={<ProfileDetailsPage />} />
                <Route path="/profile/edit" element={<ProfileEditPage />} />

                <Route path="/admin" element={<Navigate to="/" replace />} />
              </Route>

              <Route path="/" element={<HomePage />} />
              <Route path="/signin" element={<SignInPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/*" element={<ErrorPage />} />
            </Routes>
          )}
          <InstallApp />
        </MainContainer>
      </ToastProvider>
      {user?.role !== 'ADMIN' && <BottomNav />}
    </>
  );
}

export default App;
