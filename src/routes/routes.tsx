import { createBrowserRouter } from 'react-router-dom';
import App from '../App';
import CustomPracticePage from '../pages/CustomPracticePage';
import GuidePage from '../pages/GuidePage';
import LessonPracticePage from '../pages/LessonPracticePage';
import LessonsPage from '../pages/LessonsPage';
import Login from '../pages/Login';
import Register from '../pages/Register';
import SpeedTestPage from '../pages/SpeedTestPage';
import StatsPage from '../pages/StatsPage';
import { adminRoutes } from './admin.routes';
import { staffRoutes } from './staff.routes';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />, // Public layout: general users do NOT need to log in for lessons
    children: [
      {
        index: true,
        element: <LessonsPage />,
      },
      {
        path: 'lessons',
        element: <LessonsPage />,
      },
      {
        path: 'lessons/:lessonId',
        element: <LessonPracticePage />,
      },
      {
        path: 'speed-test',
        element: <SpeedTestPage />,
      },
      {
        path: 'custom',
        element: <CustomPracticePage />,
      },
      {
        path: 'custom-practice',
        element: <CustomPracticePage />,
      },
      {
        path: 'stats',
        element: <StatsPage />,
      },
      {
        path: 'guide',
        element: <GuidePage />,
      },
    ],
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  ...adminRoutes,
  ...staffRoutes,
]);

export default router;
