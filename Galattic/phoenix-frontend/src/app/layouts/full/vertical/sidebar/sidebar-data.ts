import { NavItem } from './nav-item/nav-item';

export const navItems: NavItem[] = [
  {
    navCap: 'Menu'
  },
  {
    displayName: 'Home',
    iconName: 'home',
    route: '/home',
  },
  {
    displayName: 'Daily Performances',
    iconName: 'trending-up',
    route: '/datatable/performances',
  },
  {
    displayName: 'Images',
    iconName: 'photo',
    route: '/datatable/images',
  },
  {
    displayName: 'Creation Settings',
    iconName: 'rocket',
    route: '/launcher',
  }
];