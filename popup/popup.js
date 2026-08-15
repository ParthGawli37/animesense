import { StaticMetadataProvider } from '../metadata/static-provider.js';
import { StorageService } from '../storage/storage-service.js';
import { ChromeLocalStorageEngine } from '../storage/chrome-local-storage.js';
import { TasteProfileService } from '../profile/taste-profile-service.js';
import { RecommendationEngine } from '../recommendation/recommendation-engine.js';
import { LibraryService } from '../library/library-service.js';
import { EvaluationService } from '../evaluation/evaluation-service.js';
import { HomeView } from './views/home-view.js';
import { MyAnimeView } from './views/my-anime-view.js';
import { SearchView } from './views/search-view.js';
import { TasteView } from './views/taste-view.js';
import { SettingsView } from './views/settings-view.js';
import { OnboardingView } from './views/onboarding-view.js';
document.addEventListener('DOMContentLoaded', async () => {
  // 1. Initialize Service Layer
  const storageEngine = new ChromeLocalStorageEngine();
  const storageService = new StorageService(storageEngine);
  const metadataProvider = new StaticMetadataProvider();
  const tasteService = new TasteProfileService(storageService, metadataProvider);
  const recommendationEngine = new RecommendationEngine(metadataProvider);
  const libraryService = new LibraryService(storageService, metadataProvider, tasteService, recommendationEngine);
  const evalService = new EvaluationService(storageEngine);

  // 2. Resolve View Containers
  const tabNav = document.getElementById('app-tab-nav');
  const onboardingContainer = document.getElementById('tab-onboarding');
  const homeContainer = document.getElementById('tab-home');
  const myAnimeContainer = document.getElementById('tab-my-anime');
  const searchContainer = document.getElementById('tab-search');
  const tasteContainer = document.getElementById('tab-taste');
  const settingsContainer = document.getElementById('tab-settings');

  // 3. Navigation Controls
  const navButtons = document.querySelectorAll('.nav-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  const switchTab = async tabName => {
    tabNav.classList.remove('hidden');
    navButtons.forEach(btn => {
      const isTarget = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('active', isTarget);
      btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });
    tabPanes.forEach(pane => {
      const isTarget = pane.id === `tab-${tabName}`;
      pane.classList.toggle('active', isTarget);
    });
    const targetView = viewMap[tabName];
    if (targetView) {
      await targetView.render();
    }
  };
  const startOnboardingFlow = async (isRecalibration = false) => {
    tabNav.classList.add('hidden');
    tabPanes.forEach(p => p.classList.toggle('active', p.id === 'tab-onboarding'));
    const onboardingView = new OnboardingView(onboardingContainer, metadataProvider, libraryService, async () => {
      tabNav.classList.remove('hidden');
      await switchTab('home');
    }, isRecalibration);
    await onboardingView.render();
  };

  // 4. Initialize View Controllers
  const onGlobalStateChange = () => {
    // Synchronize views
  };
  const homeView = new HomeView(homeContainer, libraryService, evalService, onGlobalStateChange);
  const myAnimeView = new MyAnimeView(myAnimeContainer, libraryService, onGlobalStateChange);
  const searchView = new SearchView(searchContainer, metadataProvider, libraryService, storageService, onGlobalStateChange);
  const tasteView = new TasteView(tasteContainer, tasteService);
  const settingsView = new SettingsView(settingsContainer, storageService, tasteService, evalService, async () => {
    const activeTab = document.querySelector('.nav-btn.active')?.getAttribute('data-tab');
    if (activeTab === 'settings') await settingsView.render();
    if (activeTab === 'home') await homeView.render(true);
    if (activeTab === 'taste') await tasteView.render();
    if (activeTab === 'my-anime') await myAnimeView.render();
  },
  // On Recalibrate Request
  () => startOnboardingFlow(true),
  // On Factory Reset
  () => startOnboardingFlow(false));
  const viewMap = {
    home: homeView,
    'my-anime': myAnimeView,
    search: searchView,
    taste: tasteView,
    settings: settingsView
  };
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      if (tab) switchTab(tab);
    });
  });

  // 5. Header Clickable Refresh
  const headerLogoBtn = document.getElementById('header-logo-btn');
  headerLogoBtn?.addEventListener('click', async () => {
    const settings = await storageService.getSettings();
    if (!settings.onboardingCompleted) {
      await startOnboardingFlow(false);
      return;
    }
    await switchTab('home');
    await homeView.refresh();
  });

  // 6. Startup Flow: Check Onboarding State
  try {
    const settings = await storageService.getSettings();
    if (!settings.onboardingCompleted) {
      await startOnboardingFlow(false);
    } else {
      await switchTab('home');
    }
  } catch (err) {
    console.error('[AnimeSense Popup] Initialization error:', err);
    await switchTab('home');
  }
});