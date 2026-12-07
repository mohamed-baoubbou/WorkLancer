import { Routes, Route, Link } from "react-router-dom";
import Register from "./register";
import Login from "./login";
import Register2 from "./register2";
import Profile from "./profile";
import Portfolio from "./portfolio";
import Admission from "./admissionTest";
import TellUsAbout from "./TellUsAbout";
import Home from "../pages/home";
import CreateProject from "../pages/createProject";
import ProjectsUnderReview from "../pages/ProjectsUnderReview";
import ProjectDetailReview from "../pages/ProjectDetailReview";
import AdminUserVerifications from "../pages/AdminUserVerifications";
import AdminRoute from "./AdminRoute";
import MyProjects from "../pages/MyProjects";
import MyOffers from "../pages/MyOffers";
import ProjectDetail from "../pages/ProjectDetail";
import Projects from "../pages/projects";
import Freelancers from "../pages/Freelancers";
import UserProfile from "../pages/UserProfile";
import EditProfile from "../pages/EditProfile";
import PortfolioDetail from "../pages/PortfolioDetail";
import AddPortfolio from "../pages/AddPortfolio";
import ChatPage from "../pages/ChatPage";
import MessagesPage from "../pages/MessagesPage";
import PaymentSuccess from "../pages/PaymentSuccess";
import PaymentCancel from "../pages/PaymentCancel";


function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/u/:name_user" element={<UserProfile />} />
      <Route path="/u/:name_user/portfolio" element={<UserProfile state={"portfolio"} />} />
      <Route path="/u/:name_user/ratings" element={<UserProfile state={"ratings"} />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/register/welcome" element={<Register2 />} />
      <Route path="/register/profile" element={<Profile />} />
      <Route path="/register/portfolio" element={<Portfolio />} />
      <Route path="/register/admission" element={<Admission />} />
      <Route path="/register/tell-us-about" element={<TellUsAbout />} />
      <Route path="/project/create" element={<CreateProject />} />
      <Route path="/projects/mine" element={<MyProjects />} />
      <Route path="/projects/my-offers" element={<MyOffers />} />
      <Route path="/projects/:id" element={<ProjectDetail />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/freelancers" element={<Freelancers />} />
      <Route path="/account/profile" element={<EditProfile />} />
      <Route path="/portfolio/create" element={<AddPortfolio />} />
      <Route path="/portfolio/:id" element={<PortfolioDetail />} />
      <Route path="/messages" element={<MessagesPage />} />
      <Route path="/messages/:conv_id" element={<ChatPage />} />
      <Route
        path="/admin/projects-under-review"
        element={
          <AdminRoute>
            <ProjectsUnderReview />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/projects-under-review/:idProject"
        element={
          <AdminRoute>
            <ProjectDetailReview />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <AdminRoute>
            <AdminUserVerifications />
          </AdminRoute>
        }
      />
      <Route path="/payment/success" element={<PaymentSuccess />} />
      <Route path="/payment/cancel" element={<PaymentCancel />} />
    </Routes>
  );
}

export default App;