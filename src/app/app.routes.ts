import { Routes, UrlMatchResult, UrlSegment } from '@angular/router';

export function homeCategoryMatcher(segments: UrlSegment[]): UrlMatchResult | null {
  if (segments.length === 1 && segments[0].path === 'home') {
    return { consumed: segments };
  }
  if (segments.length === 2 && segments[0].path === 'home') {
    return { consumed: segments, posParams: { category: segments[1] } };
  }
  return null;
}

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    matcher: homeCategoryMatcher,
    loadComponent: () => import('@features/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'web3-demo',
    loadComponent: () => import('@features/web3-demo/web3-demo.component').then(m => m.Web3DemoComponent)
  },
  {
    path: 'components',
    loadChildren: () => import('@features/components/components.routes').then(m => m.COMPONENTS_ROUTES)
  },
  {
    path: 'about',
    loadComponent: () => import('@features/about/about.component').then(m => m.AboutComponent)
  },
  {
    path: 'contact',
    loadComponent: () => import('@features/contact/contact.component').then(m => m.ContactComponent)
  }
];
