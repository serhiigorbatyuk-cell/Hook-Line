import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getProducts } from '@/data/products';
import type { CategoryFilter, Product } from '@/data/products';
import { getKit } from '@/data/fishing';
import type { FishId, KitId } from '@/data/fishing';
import type { BrandId } from '@/data/brands';
import { languages, translations } from '@/data/translations';
import type { LanguageCode, TranslationKey } from '@/data/translations';
import { AnnouncementBar, Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { AssistantWidget } from '@/components/AssistantWidget';
import { CompareBar } from '@/components/CompareBar';
import { AccountDialog } from '@/components/AccountDialog';
import { HomePage } from '@/pages/HomePage';
import { CatalogPage } from '@/pages/CatalogPage';
import { ProductPage } from '@/pages/ProductPage';
import { ComparePage } from '@/pages/ComparePage';
import { MapPage } from '@/pages/MapPage';
import { CartPage } from '@/pages/CartPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { SuccessPage } from '@/pages/SuccessPage';
import { FavoritesPage } from '@/pages/FavoritesPage';
import { ForecastPage } from '@/pages/ForecastPage';
import { LurePickerPage } from '@/pages/LurePickerPage';
import { CommunityPage } from '@/pages/CommunityPage';
import { DiaryPage } from '@/pages/DiaryPage';
import { WatersPage } from '@/pages/WatersPage';
import { WaterPage } from '@/pages/WaterPage';
import { FishGuidePage } from '@/pages/FishGuidePage';
import { AcademyPage } from '@/pages/AcademyPage';
import { TripCalendarPage } from '@/pages/TripCalendarPage';
import { BiteCalendarPage } from '@/pages/BiteCalendarPage';
import { RigBuilderPage } from '@/pages/RigBuilderPage';
import { ToolsPage } from '@/pages/ToolsPage';
import { LineCalculatorPage } from '@/pages/LineCalculatorPage';
import { GroundbaitCalculatorPage } from '@/pages/GroundbaitCalculatorPage';
import { BaitPickerPage } from '@/pages/BaitPickerPage';
import { PackingListPage } from '@/pages/PackingListPage';
import { RodPickerPage } from '@/pages/RodPickerPage';
import { FishIdPage } from '@/pages/FishIdPage';
import { FishingTimerPage } from '@/pages/FishingTimerPage';
import { CatchStatsPage } from '@/pages/CatchStatsPage';
import { PersonalRecordsPage } from '@/pages/PersonalRecordsPage';
import { COMPARE_LIMIT, LanguageContext, requiresAccount, themeOptions } from '@/lib/ui';
import type { CartItem, LinkedAccount, OrderDetails, SectionId, Theme, View } from '@/lib/ui';

type AssistantSeed = { text: string; nonce: number } | null;
/** Target the guest tried to open before signing in; opened right after the account is linked. */
type PendingAccess = { view: View } | { section: SectionId } | null;

export default function App() {
  const [view, setView] = useState<View>('home');
  const [selectedProductId, setSelectedProductId] = useState('river-pro-240');
  const [query, setQuery] = useState('');
  const [catalogFish, setCatalogFish] = useState<FishId | 'all'>('all');
  const [catalogBrand, setCatalogBrand] = useState<BrandId | 'all'>('all');
  const [catalogCategory, setCatalogCategory] = useState<CategoryFilter>('all');
  const [compareIds, setCompareIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('kliov-compare');
      const parsed: unknown = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(parsed)) return [];
      const knownIds = new Set(getProducts('en').map((product) => product.id));
      const unique = parsed.filter(
        (id, index, list): id is string => typeof id === 'string' && knownIds.has(id) && list.indexOf(id) === index,
      );
      return unique.slice(0, COMPARE_LIMIT);
    } catch {
      return [];
    }
  });
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('kliov-favorites');
      const parsed: unknown = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(parsed)) return [];
      const knownIds = new Set(getProducts('en').map((product) => product.id));
      return parsed.filter(
        (id, index, list): id is string => typeof id === 'string' && knownIds.has(id) && list.indexOf(id) === index,
      );
    } catch {
      return [];
    }
  });
  const [mapFocus, setMapFocus] = useState<{ id: string | null; nonce: number }>({ id: null, nonce: 0 });
  const [activeWaterId, setActiveWaterId] = useState<string | null>(null);
  const [fishGuideId, setFishGuideId] = useState<FishId | null>(null);
  const [diarySeed, setDiarySeed] = useState<{ waterId?: string; fishId?: FishId; nonce: number } | null>(null);
  const diaryNonce = useRef(0);
  const [tripSeed, setTripSeed] = useState<{ date: string; nonce: number } | null>(null);
  const tripNonce = useRef(0);
  const [baitSeed, setBaitSeed] = useState<FishId | null>(null);
  const [rigSeed, setRigSeed] = useState<FishId | null>(null);
  const [account, setAccount] = useState<LinkedAccount | null>(() => {
    try {
      const saved = localStorage.getItem('kliov-account');
      const parsed: unknown = saved ? JSON.parse(saved) : null;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      const candidate = parsed as Partial<LinkedAccount>;
      if (
        typeof candidate.email !== 'string' ||
        typeof candidate.name !== 'string' ||
        !candidate.email.includes('@')
      ) {
        return null;
      }
      return {
        id: typeof candidate.id === 'string' ? candidate.id : 'local-account',
        name: candidate.name || candidate.email.split('@')[0],
        email: candidate.email,
        provider: candidate.provider === 'supabase' ? 'supabase' : 'local',
        linkedAt: typeof candidate.linkedAt === 'number' ? candidate.linkedAt : Date.now(),
      };
    } catch {
      return null;
    }
  });
  const [accountOpen, setAccountOpen] = useState(false);
  /** Section the guest tried to open; opened automatically after they sign in. */
  const [pendingAccess, setPendingAccess] = useState<PendingAccess>(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantSeed, setAssistantSeed] = useState<AssistantSeed>(null);
  const seedNonce = useRef(0);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('kliov-cart');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('hookline-language');
    return languages.some((item) => item.code === saved) ? (saved as LanguageCode) : 'en';
  });
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('hookline-theme');
    return themeOptions.some((option) => option.id === saved) ? (saved as Theme) : 'light';
  });

  const products = useMemo(() => getProducts(language), [language]);
  const selectedProduct = products.find((product) => product.id === selectedProductId) ?? products[0];
  const compareProducts = useMemo(
    () =>
      compareIds
        .map((id) => products.find((product) => product.id === id))
        .filter((product): product is Product => Boolean(product)),
    [compareIds, products],
  );
  const showCompareBar = compareProducts.length > 0 && view !== 'compare';

  useEffect(() => {
    localStorage.setItem('kliov-cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('kliov-compare', JSON.stringify(compareIds));
  }, [compareIds]);

  useEffect(() => {
    localStorage.setItem('kliov-favorites', JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  useEffect(() => {
    if (account) localStorage.setItem('kliov-account', JSON.stringify(account));
    else localStorage.removeItem('kliov-account');
  }, [account]);

  useEffect(() => {
    localStorage.setItem('hookline-language', language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    localStorage.setItem('hookline-theme', theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Re-localize products that are already in the cart when the language changes.
  useEffect(() => {
    setCart((current) => {
      let changed = false;
      const next = current.map((item) => {
        const updated = products.find((product) => product.id === item.product.id);
        if (updated && updated !== item.product) {
          changed = true;
          return { ...item, product: updated };
        }
        return item;
      });
      return changed ? next : current;
    });
  }, [products]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navigate = useCallback(
    (nextView: View) => {
      if (requiresAccount(nextView) && !account) {
        setPendingAccess({ view: nextView });
        setAccountOpen(true);
        return;
      }
      setView(nextView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [account],
  );

  // If the account is unlinked while a registered-only section is open, leave it.
  useEffect(() => {
    if (!account && requiresAccount(view)) setView('home');
  }, [account, view]);

  const closeAccountDialog = useCallback(() => {
    setAccountOpen(false);
    setPendingAccess(null);
  }, []);

  const handleAccountLink = useCallback(
    (linked: LinkedAccount) => {
      setAccount(linked);
      setAccountOpen(false);
      if (!pendingAccess) return;
      if ('view' in pendingAccess) {
        setView(pendingAccess.view);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const target = pendingAccess.section;
        setView('home');
        window.setTimeout(
          () => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
          120,
        );
      }
      setPendingAccess(null);
    },
    [pendingAccess],
  );

  const handleAccountUnlink = useCallback(() => {
    setAccount(null);
    setPendingAccess(null);
    setView((current) => (requiresAccount(current) ? 'home' : current));
  }, []);

  const goToCatalog = useCallback(() => {
    setCatalogFish('all');
    setCatalogBrand('all');
    setCatalogCategory('all');
    navigate('catalog');
  }, [navigate]);

  const openBrandCatalog = useCallback(
    (brandId: BrandId) => {
      setCatalogFish('all');
      setCatalogBrand(brandId);
      setCatalogCategory('all');
      navigate('catalog');
    },
    [navigate],
  );

  /** Quick jump from the home category cards: opens the catalog pre-filtered to one category. */
  const openCategoryCatalog = useCallback(
    (category: CategoryFilter) => {
      setCatalogFish('all');
      setCatalogBrand('all');
      setCatalogCategory(category);
      navigate('catalog');
    },
    [navigate],
  );

  const toggleCompare = useCallback((product: Product) => {
    setCompareIds((current) => {
      if (current.includes(product.id)) return current.filter((id) => id !== product.id);
      if (current.length >= COMPARE_LIMIT) return current;
      return [...current, product.id];
    });
  }, []);

  const removeFromCompare = useCallback((id: string) => {
    setCompareIds((current) => current.filter((item) => item !== id));
  }, []);

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const toggleFavorite = useCallback((product: Product) => {
    setFavoriteIds((current) =>
      current.includes(product.id) ? current.filter((id) => id !== product.id) : [...current, product.id],
    );
  }, []);

  const favoriteProducts = useMemo(
    () =>
      favoriteIds
        .map((id) => products.find((product) => product.id === id))
        .filter((product): product is Product => Boolean(product)),
    [favoriteIds, products],
  );

  const goToMap = useCallback(
    (waterId?: string) => {
      setMapFocus((current) => ({ id: waterId ?? null, nonce: current.nonce + 1 }));
      navigate('map');
    },
    [navigate],
  );

  const openWater = useCallback(
    (waterId: string) => {
      setActiveWaterId(waterId);
      navigate('water');
    },
    [navigate],
  );

  const openFishGuide = useCallback(
    (fishId?: FishId) => {
      setFishGuideId(fishId ?? null);
      navigate('fish-guide');
    },
    [navigate],
  );

  const goToDiary = useCallback(
    (waterId?: string, fishId?: FishId) => {
      diaryNonce.current += 1;
      setDiarySeed({ waterId, fishId, nonce: diaryNonce.current });
      navigate('diary');
    },
    [navigate],
  );

  const goToTripCalendar = useCallback(
    (date?: string) => {
      if (date) {
        tripNonce.current += 1;
        setTripSeed({ date, nonce: tripNonce.current });
      } else {
        setTripSeed(null);
      }
      navigate('trip-calendar');
    },
    [navigate],
  );

  const openBaitPicker = useCallback(
    (fishId?: FishId) => {
      setBaitSeed(fishId ?? null);
      navigate('bait-picker');
    },
    [navigate],
  );

  const openRigBuilder = useCallback(
    (fishId?: FishId) => {
      setRigSeed(fishId ?? null);
      navigate('rig-builder');
    },
    [navigate],
  );

  const goToLureCatalog = useCallback(() => {
    setCatalogFish('all');
    setCatalogBrand('all');
    setCatalogCategory('lures');
    navigate('catalog');
  }, [navigate]);

  const goToSection = (section: SectionId) => {
    if (section === 'delivery' && !account) {
      setPendingAccess({ section });
      setAccountOpen(true);
      return;
    }
    const scroll = () => document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (view !== 'home') {
      setView('home');
      window.setTimeout(scroll, 90);
    } else {
      scroll();
    }
  };

  const openProduct = (product: Product) => {
    setSelectedProductId(product.id);
    navigate('product');
  };

  const openProductById = useCallback(
    (productId: string) => {
      setSelectedProductId(productId);
      navigate('product');
    },
    [navigate],
  );

  const openAssistant = useCallback((seed?: string) => {
    setAssistantOpen(true);
    if (seed) {
      seedNonce.current += 1;
      setAssistantSeed({ text: seed, nonce: seedNonce.current });
    }
  }, []);

  const addToCart = (product: Product) =>
    setCart((current) => {
      const existing = current.find((item) => item.product.id === product.id);
      return existing
        ? current.map((item) => (item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
        : [...current, { product, quantity: 1 }];
    });

  /** Adds every item of a ready kit to the cart, merging with what is already there. */
  const addKitToCart = useCallback(
    (kitId: KitId) => {
      const kit = getKit(kitId, language);
      setCart((current) => {
        const next = current.map((item) => ({ ...item }));
        kit.items.forEach((kitItem) => {
          const product = products.find((entry) => entry.id === kitItem.productId);
          if (!product) return;
          const existing = next.find((item) => item.product.id === product.id);
          if (existing) existing.quantity += kitItem.quantity;
          else next.push({ product, quantity: kitItem.quantity });
        });
        return next;
      });
    },
    [language, products],
  );

  const updateQuantity = (id: string, quantity: number) =>
    setCart((current) =>
      quantity < 1
        ? current.filter((item) => item.product.id !== id)
        : current.map((item) => (item.product.id === id ? { ...item, quantity } : item)),
    );

  const removeFromCart = (id: string) => setCart((current) => current.filter((item) => item.product.id !== id));

  const completeOrder = (details: OrderDetails) => {
    setCart([]);
    setOrder(details);
    navigate('success');
  };

  const t = useCallback(
    (key: TranslationKey) => translations[language][key] ?? translations.en[key],
    [language],
  );

  const contextValue = useMemo(
    () => ({ language, setLanguage, theme, setTheme, t, openAssistant }),
    [language, theme, t, openAssistant],
  );

  const cartView = (
    <CartPage
      items={cart}
      onUpdate={updateQuantity}
      onRemove={removeFromCart}
      onCatalog={goToCatalog}
      onCheckout={() => navigate('checkout')}
      onOpenProduct={openProduct}
      onAdd={addToCart}
      comparedIds={compareIds}
      onToggleCompare={toggleCompare}
      favoriteIds={favoriteIds}
      onToggleFavorite={toggleFavorite}
    />
  );

  const shownView: View = !account && requiresAccount(view) ? 'home' : view;
  let content;
  if (shownView === 'home')
    content = (
      <HomePage
        onOpen={openProduct}
        onAdd={addToCart}
        onAddKit={addKitToCart}
        onCatalog={goToCatalog}
        onMap={() => goToMap()}
        onForecast={() => navigate('forecast')}
        onLurePicker={() => navigate('lure-picker')}
        onCommunity={() => navigate('community')}
        onWaters={() => navigate('waters')}
        onFishGuide={() => openFishGuide()}
        onDiary={() => goToDiary()}
        onAcademy={() => navigate('academy')}
        onTools={() => navigate('tools')}
        onDelivery={() => goToSection('delivery')}
        locked={!account}
        onBrandCatalog={openBrandCatalog}
        onCategoryCatalog={openCategoryCatalog}
        comparedIds={compareIds}
        onToggleCompare={toggleCompare}
        favoriteIds={favoriteIds}
        onToggleFavorite={toggleFavorite}
      />
    );
  if (shownView === 'catalog')
    content = (
      <CatalogPage
        query={query}
        onQueryChange={setQuery}
        fishFilter={catalogFish}
        brandFilter={catalogBrand}
        category={catalogCategory}
        onFishFilterChange={setCatalogFish}
        onBrandFilterChange={setCatalogBrand}
        onCategoryChange={setCatalogCategory}
        comparedIds={compareIds}
        onToggleCompare={toggleCompare}
        favoriteIds={favoriteIds}
        onToggleFavorite={toggleFavorite}
        onOpen={openProduct}
        onAdd={addToCart}
        onAddKit={addKitToCart}
      />
    );
  if (shownView === 'product')
    content = (
      <ProductPage
        product={selectedProduct}
        onBack={() => navigate('catalog')}
        onAdd={addToCart}
        onOpen={openProduct}
        onGoCart={() => navigate('cart')}
        compared={compareIds.includes(selectedProduct.id)}
        compareDisabled={compareIds.length >= COMPARE_LIMIT}
        comparedIds={compareIds}
        onToggleCompare={toggleCompare}
        favorited={favoriteIds.includes(selectedProduct.id)}
        favoriteIds={favoriteIds}
        onToggleFavorite={toggleFavorite}
      />
    );
  if (shownView === 'favorites')
    content = (
      <FavoritesPage
        products={favoriteProducts}
        onOpen={openProduct}
        onAdd={addToCart}
        comparedIds={compareIds}
        onToggleCompare={toggleCompare}
        onToggleFavorite={toggleFavorite}
        onCatalog={goToCatalog}
      />
    );
  if (shownView === 'forecast')
    content = (
      <ForecastPage
        onMap={(waterId) => goToMap(waterId)}
        onOpen={openProduct}
        onAdd={addToCart}
      />
    );
  if (shownView === 'lure-picker')
    content = <LurePickerPage onOpen={openProduct} onAdd={addToCart} onCatalogLures={goToLureCatalog} />;
  if (shownView === 'community')
    content = <CommunityPage accountName={account?.name ?? ''} onOpenWater={openWater} />;
  if (shownView === 'compare')
    content = (
      <ComparePage
        products={compareProducts}
        onHome={() => navigate('home')}
        onCatalog={goToCatalog}
        onOpen={openProduct}
        onAdd={addToCart}
        onRemove={removeFromCompare}
        onClear={clearCompare}
      />
    );
  if (shownView === 'map')
    content = (
      <MapPage
        key={`map-${mapFocus.nonce}`}
        initialWaterId={mapFocus.id}
        onOpen={openProduct}
        onAdd={addToCart}
        onAddKit={addKitToCart}
        onOpenWater={openWater}
      />
    );
  if (shownView === 'waters') content = <WatersPage onOpenWater={openWater} />;
  if (shownView === 'water')
    content = (
      <WaterPage
        waterId={activeWaterId}
        onBack={() => navigate('waters')}
        onShowOnMap={(waterId) => goToMap(waterId)}
        onOpenFish={openFishGuide}
        onOpenWater={openWater}
        onAddCatch={goToDiary}
        onOpen={openProduct}
        onAdd={addToCart}
        onAddKit={addKitToCart}
      />
    );
  if (shownView === 'fish-guide')
    content = (
      <FishGuidePage
        selectedFishId={fishGuideId}
        onSelectFish={setFishGuideId}
        onOpenWater={openWater}
        onOpenWaters={() => navigate('waters')}
      />
    );
  if (shownView === 'diary')
    content = (
      <DiaryPage
        key={`diary-${diarySeed?.nonce ?? 0}`}
        initialWaterId={diarySeed?.waterId}
        initialFishId={diarySeed?.fishId}
        onOpenWater={openWater}
        onOpenFishGuide={openFishGuide}
      />
    );
  if (shownView === 'academy')
    content = (
      <AcademyPage
        onOpenTrips={() => goToTripCalendar()}
        onOpenBite={() => navigate('bite-calendar')}
        onOpenRigBuilder={() => openRigBuilder()}
        onOpenLine={() => navigate('line-calculator')}
        onOpenGroundbait={() => navigate('groundbait-calculator')}
        onOpenBaitPicker={() => openBaitPicker()}
        onOpenPackingList={() => navigate('packing-list')}
        onOpenRodPicker={() => navigate('rod-picker')}
        onOpenFishId={() => navigate('fish-id')}
        onOpenFishingTimer={() => navigate('fishing-timer')}
        onOpenCatchStats={() => navigate('catch-stats')}
        onOpenPersonalRecords={() => navigate('personal-records')}
        onOpenTools={() => navigate('tools')}
      />
    );
  if (shownView === 'trip-calendar')
    content = (
      <TripCalendarPage
        key={`trip-calendar-${tripSeed?.nonce ?? 0}`}
        initialDate={tripSeed?.date}
        onOpenBiteCalendar={() => navigate('bite-calendar')}
        onOpenFishGuide={openFishGuide}
      />
    );
  if (shownView === 'bite-calendar')
    content = (
      <BiteCalendarPage
        onPlanTrip={(date) => goToTripCalendar(date)}
        onForecast={() => navigate('forecast')}
        onOpenFishGuide={openFishGuide}
      />
    );
  if (shownView === 'rig-builder')
    content = <RigBuilderPage key={`rig-builder-${rigSeed ?? 'default'}`} initialFishId={rigSeed ?? undefined} />;
  if (shownView === 'tools')
    content = (
      <ToolsPage
        onOpenLine={() => navigate('line-calculator')}
        onOpenGroundbait={() => navigate('groundbait-calculator')}
        onOpenBait={() => openBaitPicker()}
        onOpenPacking={() => navigate('packing-list')}
        onOpenRodPicker={() => navigate('rod-picker')}
        onOpenFishId={() => navigate('fish-id')}
        onOpenTimer={() => navigate('fishing-timer')}
        onOpenStats={() => navigate('catch-stats')}
        onOpenRecords={() => navigate('personal-records')}
        onOpenAcademy={() => navigate('academy')}
        onOpenTripCalendar={() => goToTripCalendar()}
      />
    );
  if (shownView === 'line-calculator')
    content = <LineCalculatorPage onNavigateTool={(next) => navigate(next)} />;
  if (shownView === 'groundbait-calculator')
    content = <GroundbaitCalculatorPage onNavigateTool={(next) => navigate(next)} />;
  if (shownView === 'bait-picker')
    content = (
      <BaitPickerPage
        key={`bait-picker-${baitSeed ?? 'default'}`}
        initialFishId={baitSeed ?? undefined}
        onNavigateTool={(next) => navigate(next)}
        onOpenRig={(fishId) => openRigBuilder(fishId)}
        onOpenLurePicker={() => navigate('lure-picker')}
        onOpenGuide={(fishId) => openFishGuide(fishId)}
      />
    );
  if (shownView === 'packing-list')
    content = (
      <PackingListPage
        onNavigateTool={(next) => navigate(next)}
        onOpenBait={(fishId) => openBaitPicker(fishId)}
        onOpenRig={(fishId) => openRigBuilder(fishId)}
      />
    );
  if (shownView === 'rod-picker')
    content = (
      <RodPickerPage
        onNavigateTool={(next) => navigate(next)}
        onOpenProduct={(productId) => openProductById(productId)}
        onOpenCatalogRods={() => openCategoryCatalog('rods')}
      />
    );
  if (shownView === 'fish-id')
    content = (
      <FishIdPage
        onNavigateTool={(next) => navigate(next)}
        onOpenGuide={(fishId) => openFishGuide(fishId)}
        onOpenBait={(fishId) => openBaitPicker(fishId)}
        onAddToDiary={(fishId) => goToDiary(undefined, fishId)}
      />
    );
  if (shownView === 'fishing-timer')
    content = <FishingTimerPage onNavigateTool={(next) => navigate(next)} onOpenDiary={() => goToDiary()} />;
  if (shownView === 'catch-stats')
    content = (
      <CatchStatsPage
        onNavigateTool={(next) => navigate(next)}
        onOpenDiary={() => goToDiary()}
        onOpenRecords={() => navigate('personal-records')}
        onOpenWater={openWater}
        onOpenFishGuide={openFishGuide}
      />
    );
  if (shownView === 'personal-records')
    content = (
      <PersonalRecordsPage
        onNavigateTool={(next) => navigate(next)}
        onOpenDiary={() => goToDiary()}
        onOpenStats={() => navigate('catch-stats')}
        onOpenFishGuide={openFishGuide}
        onOpenWater={openWater}
      />
    );
  if (shownView === 'cart') content = cartView;
  if (shownView === 'checkout')
    content = cart.length ? (
      <CheckoutPage items={cart} onBack={() => navigate('cart')} onComplete={completeOrder} />
    ) : (
      cartView
    );
  if (shownView === 'success' && order)
    content = <SuccessPage order={order} onHome={() => navigate('home')} onCatalog={goToCatalog} />;

  return (
    <LanguageContext.Provider value={contextValue}>
      <div
        className={`flex min-h-screen flex-col bg-[var(--bg)] text-[var(--ink)] ${showCompareBar ? 'pb-32 sm:pb-24' : ''}`}
      >
        <AnnouncementBar />
        <Header
          currentView={shownView}
          cartCount={cartCount}
          favoritesCount={favoriteProducts.length}
          account={account}
          onAccount={() => {
            setPendingAccess(null);
            setAccountOpen(true);
          }}
          searchValue={query}
          onNavigate={(nextView) => {
            if (nextView === 'catalog' && view !== 'catalog') {
              setCatalogFish('all');
              setCatalogBrand('all');
              setCatalogCategory('all');
            }
            if (nextView === 'fish-guide') setFishGuideId(null);
            if (nextView === 'diary') setDiarySeed(null);
            if (nextView === 'trip-calendar') setTripSeed(null);
            if (nextView === 'bait-picker') setBaitSeed(null);
            if (nextView === 'rig-builder') setRigSeed(null);
            navigate(nextView);
          }}
          onSection={goToSection}
          onSearchChange={(value) => {
            setQuery(value);
            if (value && view !== 'catalog') navigate('catalog');
          }}
        />
        <div className="flex-1">{content}</div>
        <Footer
          onHome={() => navigate('home')}
          onCatalog={goToCatalog}
          onCommunity={() => navigate('community')}
          onWaters={() => navigate('waters')}
          onFishGuide={() => openFishGuide()}
          onDiary={() => goToDiary()}
          onAcademy={() => navigate('academy')}
          onTripCalendar={() => goToTripCalendar()}
          onBiteCalendar={() => navigate('bite-calendar')}
          onRigBuilder={() => openRigBuilder()}
          onTools={() => navigate('tools')}
          onLineCalculator={() => navigate('line-calculator')}
          onGroundbaitCalculator={() => navigate('groundbait-calculator')}
          onBaitPicker={() => openBaitPicker()}
          onPackingList={() => navigate('packing-list')}
          onRodPicker={() => navigate('rod-picker')}
          onFishId={() => navigate('fish-id')}
          onFishingTimer={() => navigate('fishing-timer')}
          onCatchStats={() => navigate('catch-stats')}
          onPersonalRecords={() => navigate('personal-records')}
          onSection={goToSection}
          locked={!account}
        />
        <AssistantWidget
          open={assistantOpen}
          seed={assistantSeed}
          onOpen={() => openAssistant()}
          onClose={() => setAssistantOpen(false)}
          onAddKit={addKitToCart}
          onOpenMap={goToMap}
        />
        <AccountDialog
          open={accountOpen}
          onClose={closeAccountDialog}
          account={account}
          favoritesCount={favoriteProducts.length}
          cartCount={cartCount}
          compareCount={compareIds.length}
          prompt={pendingAccess ? ('view' in pendingAccess ? 'features' : 'delivery') : null}
          onLink={handleAccountLink}
          onUnlink={handleAccountUnlink}
        />
        {showCompareBar && (
          <CompareBar
            products={compareProducts}
            onOpen={openProduct}
            onRemove={removeFromCompare}
            onClear={clearCompare}
            onCompare={() => navigate('compare')}
          />
        )}
      </div>
    </LanguageContext.Provider>
  );
}
