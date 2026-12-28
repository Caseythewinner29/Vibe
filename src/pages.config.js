/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import BoardDetail from './pages/BoardDetail';
import Boards from './pages/Boards';
import Create from './pages/Create';
import Discover from './pages/Discover';
import Friends from './pages/Friends';
import GamePlay from './pages/GamePlay';
import Games from './pages/Games';
import Home from './pages/Home';
import KCBusiness from './pages/KCBusiness';
import Messages from './pages/Messages';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Stories from './pages/Stories';
import Tasks from './pages/Tasks';
import Watch from './pages/Watch';
import __Layout from './Layout.jsx';


export const PAGES = {
    "BoardDetail": BoardDetail,
    "Boards": Boards,
    "Create": Create,
    "Discover": Discover,
    "Friends": Friends,
    "GamePlay": GamePlay,
    "Games": Games,
    "Home": Home,
    "KCBusiness": KCBusiness,
    "Messages": Messages,
    "Profile": Profile,
    "Settings": Settings,
    "Stories": Stories,
    "Tasks": Tasks,
    "Watch": Watch,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};