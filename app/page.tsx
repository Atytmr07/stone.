"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Star, ChevronLeft, ChevronDown, ChevronRight,
  Coffee, Wine, UtensilsCrossed, IceCream, Sandwich,
  Clock, MapPin, Phone, Mail, Send, LogOut, Plus,
  Trash2, Eye, EyeOff, Globe, Lock, User,
  Navigation, Camera,
} from "lucide-react";

// ─── TYPES ────────────────────────────────────────────────────────────────────
type ViewType = "home" | "about" | "menu_categories" | "menu_items" | "contact" | "admin_login" | "admin_dashboard";
type Language = "tr" | "en";

interface MenuItem {
  id: string; categoryId: string;
  name: { tr: string; en: string };
  description: { tr: string; en: string };
  price: number; prepTime: number; imageUrl: string;
}
interface Category {
  id: string; name: { tr: string; en: string }; icon: string; imageUrl: string;
}

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const C = {
  pageBg:   "#F7F6F3",
  surface:  "#FFFFFF",
  surfaceAlt: "#EFECEA",
  text:     "#1A1A1A",
  text2:    "#555555",
  muted:    "#A0A0A0",
  accent:   "#3D3D3D",
  accent2:  "#6B6B6B",
  border:   "#E2DFD9",
  borderLight: "#EDEBE6",
  heroBg:   "#0A0A0C",
} as const;

// ─── MOCK DB ──────────────────────────────────────────────────────────────────
const INITIAL_CATEGORIES: Category[] = [
  { id: "kahve",     name: { tr: "Kahve",     en: "Coffee"    }, icon: "coffee",   imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80" },
  { id: "icecekler", name: { tr: "İçecekler", en: "Drinks"    }, icon: "wine",     imageUrl: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&q=80" },
  { id: "yiyecekler",name: { tr: "Yiyecekler",en: "Food"      }, icon: "food",     imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80" },
  { id: "tatlilar",  name: { tr: "Tatlılar",  en: "Desserts"  }, icon: "dessert",  imageUrl: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&q=80" },
  { id: "brunch",    name: { tr: "Brunch",    en: "Brunch"    }, icon: "sandwich", imageUrl: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&q=80" },
  { id: "kokteyller",name: { tr: "Kokteyller",en: "Cocktails" }, icon: "cocktail", imageUrl: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=600&q=80" },
];

const INITIAL_ITEMS: MenuItem[] = [
  { id:"k1", categoryId:"kahve",      name:{tr:"Stone Espresso",          en:"Stone Espresso"},          description:{tr:"Tek kökenli çekirdeklerden hazırlanan yoğun ve dengeli espresso.",   en:"Rich, balanced espresso from single-origin beans."},          price:120, prepTime:5,  imageUrl:"https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400&q=80" },
  { id:"k2", categoryId:"kahve",      name:{tr:"Deniz Breeze Latte",      en:"Sea Breeze Latte"},        description:{tr:"Kadifemsi sütlü latte, vanilya aromalı.",                             en:"Velvety milk latte with a hint of vanilla."},                  price:145, prepTime:7,  imageUrl:"https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&q=80" },
  { id:"k3", categoryId:"kahve",      name:{tr:"Cold Brew Titan",         en:"Cold Brew Titan"},         description:{tr:"24 saat soğuk demleme. Çikolata notlarıyla zengin içim.",             en:"24-hour cold brew with deep chocolate undertones."},           price:165, prepTime:3,  imageUrl:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&q=80" },
  { id:"k4", categoryId:"kahve",      name:{tr:"Kıyı Flat White",         en:"Coastal Flat White"},      description:{tr:"Mikro köpük ile kremsi flat white. Her yudumda kıyının huzuru.",     en:"Creamy flat white with micro-foam. Peace of the shore."},      price:155, prepTime:6,  imageUrl:"https://images.unsplash.com/photo-1534040385115-33dcb3acba5b?w=400&q=80" },
  { id:"i1", categoryId:"icecekler",  name:{tr:"Tropikal Limonata",       en:"Tropical Lemonade"},       description:{tr:"Taze limon, mango püresi ve nane yaprakları.",                        en:"Fresh lemon, mango purée, and mint leaves."},                  price:95,  prepTime:5,  imageUrl:"https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80" },
  { id:"i2", categoryId:"icecekler",  name:{tr:"Sunset Smoothie",         en:"Sunset Smoothie"},         description:{tr:"Karpuz, ananas ve hindistan cevizi sütü.",                            en:"Watermelon, pineapple, and coconut milk."},                    price:130, prepTime:8,  imageUrl:"https://images.unsplash.com/photo-1590301157890-4810ed352733?w=400&q=80" },
  { id:"i3", categoryId:"icecekler",  name:{tr:"Matcha Oat Milk",         en:"Matcha Oat Milk"},         description:{tr:"Seremoni derecesi matcha yulaf sütü ile.",                            en:"Ceremonial matcha meets creamy oat milk."},                    price:145, prepTime:6,  imageUrl:"https://images.unsplash.com/photo-1515823662972-da6a2e4d3002?w=400&q=80" },
  { id:"y1", categoryId:"yiyecekler", name:{tr:"Deniz Mahsullü Tabak",    en:"Seafood Plate"},           description:{tr:"Günün taze balıkları, limon ve otlar eşliğinde.",                    en:"Daily-fresh grilled seafood with lemon and herbs."},           price:420, prepTime:20, imageUrl:"https://images.unsplash.com/photo-1559742811-822873691df8?w=400&q=80" },
  { id:"y2", categoryId:"yiyecekler", name:{tr:"Stone Avokado Toast",     en:"Stone Avocado Toast"},     description:{tr:"Ekşi maya, smashed avokado, cherry domates, mikrogreens.",            en:"Sourdough, smashed avocado, cherry tomatoes, microgreens."},   price:185, prepTime:12, imageUrl:"https://images.unsplash.com/photo-1541519227354-08fa5d50c820?w=400&q=80" },
  { id:"y3", categoryId:"yiyecekler", name:{tr:"Kıyı Burger",             en:"Coastal Burger"},          description:{tr:"180gr wagyu köfte, caramelized onion, truffle mayo, brioche.",       en:"180g wagyu patty, caramelized onion, truffle mayo, brioche."}, price:380, prepTime:18, imageUrl:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80" },
  { id:"t1", categoryId:"tatlilar",   name:{tr:"Tuzlu Karamel Cheesecake",en:"Salted Caramel Cheesecake"},description:{tr:"New York usulü cheesecake, tuzlu karamel sosu.",                  en:"New York-style cheesecake with salted caramel."},              price:195, prepTime:5,  imageUrl:"https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&q=80" },
  { id:"t2", categoryId:"tatlilar",   name:{tr:"Çikolata Lava Kek",       en:"Chocolate Lava Cake"},     description:{tr:"İçi akan bitter fondant, dondurma eşliğinde.",                       en:"Molten dark chocolate fondant with vanilla ice cream."},       price:210, prepTime:15, imageUrl:"https://images.unsplash.com/photo-1541783245831-57d6fb0926d3?w=400&q=80" },
  { id:"b1", categoryId:"brunch",     name:{tr:"Stone Serpme Kahvaltı",   en:"Stone Spread Breakfast"},  description:{tr:"Peynirler, zeytinler, domates, bal ve kaymak.",                      en:"Cheeses, olives, tomatoes, honey, and clotted cream."},        price:520, prepTime:20, imageUrl:"https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=600&q=80" },
  { id:"b2", categoryId:"brunch",     name:{tr:"Eggs Benedict",           en:"Eggs Benedict"},           description:{tr:"Poşe yumurta, Canadian bacon, hollandaise sos.",                    en:"Poached eggs, Canadian bacon, hollandaise sauce."},            price:285, prepTime:18, imageUrl:"https://images.unsplash.com/photo-1608039829572-78524f79c4c7?w=400&q=80" },
  { id:"ko1",categoryId:"kokteyller", name:{tr:"Stone Negroni",           en:"Stone Negroni"},           description:{tr:"Botanik cin, sweet vermouth ve Campari. Portakal kabuğu ile.",      en:"Botanical gin, sweet vermouth, and Campari. Orange peel."},    price:285, prepTime:5,  imageUrl:"https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=400&q=80" },
  { id:"ko2",categoryId:"kokteyller", name:{tr:"Sahil Mojito",            en:"Coastal Mojito"},          description:{tr:"Taze nane, limun, şeker kamışı şurubu ve premium rom.",             en:"Fresh mint, lime, sugarcane syrup, and premium rum."},         price:265, prepTime:7,  imageUrl:"https://images.unsplash.com/photo-1571950006418-c9d4d14716d2?w=400&q=80" },
  { id:"ko3",categoryId:"kokteyller", name:{tr:"Sunset Spritz",           en:"Sunset Spritz"},           description:{tr:"Aperol, prosecco, soda ve portakal dilimleri.",                      en:"Aperol, prosecco, soda water, and orange slices."},            price:245, prepTime:5,  imageUrl:"https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=400&q=80" },
];

// ─── TRANSLATIONS ─────────────────────────────────────────────────────────────
const T = {
  tr: {
    nav: { about:"Biz Kimiz", menu:"Menü", contact:"İletişim" },
    hero: { tagline:"Kıyının ruhunu her yudumda hissediyorsunuz.", scroll:"Keşfet" },
    review: {
      title:"Deneyiminizi Paylaşın", sub:"Her görüşünüz bizi daha iyi yapıyor.",
      google:"Google'da Değerlendir", contact:"Bize Ulaşın",
    },
    insta: { title:"Instagram", sub:"@stone.antalya", follow:"Takip Et" },
    location: { title:"Bizi Bulun", directions:"Yol Tarifi Al", hours:"Her gün 08:00 – 01:00" },
    about: {
      title:"Biz Kimiz",
      p1:"stone., kıyının vahşi güzelliğinden ilham alarak doğdu. 2019 yılında kurulan mekânımız; taze kahveyi, premium barı ve coastline mutfağını tek bir çatı altında buluşturuyor.",
      p2:"Her sabah gün doğumuyla birlikte hazırlanan kahvelerimiz, her akşam el yapımı kokteyller — stone. sadece bir kafe değil, bir yaşam tarzı.",
      p3:"Beachfront'ta yer alan terasımızda oturup ufka bakmak, bir stone. deneyiminin vazgeçilmez parçasıdır.",
      gallery:"Galeri",
    },
    menu: { title:"Menü", back:"Kategorilere Dön", prep:"dk" },
    contact: {
      title:"İletişim", name:"Adınız", email:"E-posta", message:"Mesajınız", send:"Gönder",
      address:"Sahil Caddesi No:1, Bodrum", phone:"+90 252 000 00 00",
      email_addr:"hello@stonebodrum.com", hours:"Her gün 08:00 – 01:00", map:"Konum",
    },
    admin: {
      login:"Admin Girişi", username:"Kullanıcı Adı", password:"Parola", enter:"Giriş Yap",
      dashboard:"Yönetim Paneli", products:"Ürün Yönetimi", add:"Yeni Ürün Ekle",
      name:"Ürün Adı", desc:"Açıklama", price:"Fiyat (₺)", image:"Görsel URL",
      category:"Kategori", prepTime:"Hazırlık (dk)", save:"Kaydet", cancel:"İptal",
      logout:"Çıkış", wrong:"Kullanıcı adı veya parola hatalı.",
    },
    footer: {
      tagline:"Kıyının ruhu, her yudumda.",
      newsletter:"Haberdar olun", newsletterSub:"Kampanya ve yenilikler için.",
      placeholder:"E-posta adresiniz",
      rights:"© 2025 stone. Tüm hakları saklıdır.",
      address:"Sahil Caddesi No:1, Bodrum", phone:"+90 252 000 00 00",
      hours:"Her gün 08:00 – 01:00",
    },
  },
  en: {
    nav: { about:"About Us", menu:"Menu", contact:"Contact" },
    hero: { tagline:"Feel the spirit of the shore in every sip.", scroll:"Explore" },
    review: {
      title:"Share Your Experience", sub:"Every review makes us better.",
      google:"Review on Google", contact:"Contact Us",
    },
    insta: { title:"Instagram", sub:"@stone.antalya", follow:"Follow" },
    location: { title:"Find Us", directions:"Get Directions", hours:"Every day 08:00 – 01:00" },
    about: {
      title:"About Us",
      p1:"stone. was born from the wild beauty of the shoreline. Founded in 2019, our venue unites fresh specialty coffee, premium cocktails, and coastal cuisine under one roof.",
      p2:"Coffees prepared at dawn, hand-crafted cocktails each evening — stone. is not just a café, it's a way of life.",
      p3:"Sitting on our beachfront terrace watching the horizon is an essential part of any stone. experience.",
      gallery:"Gallery",
    },
    menu: { title:"Menu", back:"Back to Categories", prep:"min" },
    contact: {
      title:"Contact", name:"Your Name", email:"Email", message:"Your Message", send:"Send",
      address:"Sahil Caddesi No:1, Bodrum", phone:"+90 252 000 00 00",
      email_addr:"hello@stonebodrum.com", hours:"Every day 08:00 – 01:00", map:"Location",
    },
    admin: {
      login:"Admin Login", username:"Username", password:"Password", enter:"Log In",
      dashboard:"Admin Dashboard", products:"Product Management", add:"Add New Product",
      name:"Product Name", desc:"Description", price:"Price (₺)", image:"Image URL",
      category:"Category", prepTime:"Prep Time (min)", save:"Save", cancel:"Cancel",
      logout:"Logout", wrong:"Incorrect username or password.",
    },
    footer: {
      tagline:"The spirit of the shore, in every sip.",
      newsletter:"Stay in the loop", newsletterSub:"Campaigns and updates.",
      placeholder:"Your email address",
      rights:"© 2025 stone. All rights reserved.",
      address:"Sahil Caddesi No:1, Bodrum", phone:"+90 252 000 00 00",
      hours:"Every day 08:00 – 01:00",
    },
  },
};

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const EASE_CURVE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.42, ease: EASE_CURVE } },
  exit:    { opacity: 0, y: -14, transition: { duration: 0.22, ease: EASE_CURVE } },
};

const INSTAGRAM_IMGS = [
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80",
  "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&q=80",
  "https://images.unsplash.com/photo-1559742811-822873691df8?w=400&q=80",
  "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&q=80",
  "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=400&q=80",
];

function CategoryIcon({ icon, size = 16 }: { icon: string; size?: number }) {
  const p = { size, strokeWidth: 1.5 };
  switch (icon) {
    case "coffee":   return <Coffee {...p} />;
    case "wine":     return <Wine {...p} />;
    case "food":     return <UtensilsCrossed {...p} />;
    case "dessert":  return <IceCream {...p} />;
    case "sandwich": return <Sandwich {...p} />;
    default:         return <Wine {...p} />;
  }
}

// Module-level: hover state stays here → parent never re-renders on hover
function StarRating({ selected, onSelect, accentColor, borderColor }: {
  selected: number;
  onSelect: (n: number) => void;
  accentColor: string;
  borderColor: string;
}) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex justify-center gap-3 mb-6">
      {[1, 2, 3, 4, 5].map((s) => (
        <motion.button
          key={s}
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onSelect(s)}
          whileHover={{ scale: 1.3 }}
          whileTap={{ scale: 0.88 }}
        >
          <Star
            size={28}
            strokeWidth={1.5}
            style={{
              fill: s <= (hovered || selected) ? accentColor : "none",
              color: s <= (hovered || selected) ? accentColor : borderColor,
              transition: "all 0.15s ease",
            }}
          />
        </motion.button>
      ))}
    </div>
  );
}

// Real Google Maps embed
function MapEmbed({ height = 160 }: { height?: number }) {
  return (
    <iframe
      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3191.2085908798394!2d30.6780199!3d36.885357899999995!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14c39141f0457a0f%3A0x2e006b9006bd88f2!2sstone.!5e0!3m2!1str!2str!4v1777160372952!5m2!1str!2str"
      width="100%"
      height={height}
      style={{ border: 0, display: "block" }}
      allowFullScreen
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      title="stone. location"
    />
  );
}

const INSTAGRAM_URL = "https://www.instagram.com/stone.antalya?igsh=bTN6OXZ4eGw0b3Zv";

// ═══════════════════════════════════════════════════════════════════════════════
export default function StoneApp() {
  const [currentView, setCurrentView] = useState<ViewType>("home");
  const [language,    setLanguage]    = useState<Language>("tr");
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [expandedId,  setExpandedId]  = useState<string | null>(null);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [isAuth,      setIsAuth]      = useState(false);
  const [categories]  = useState<Category[]>(INITIAL_CATEGORIES);
  const [items,       setItems]       = useState<MenuItem[]>(INITIAL_ITEMS);

  // Review — hover state lives in <StarRating>, only selected star here
  const [selStar, setSelStar] = useState(0);

  // Admin
  const [adminUser, setAdminUser] = useState("");
  const [adminPass, setAdminPass] = useState("");
  const [showPass,  setShowPass]  = useState(false);
  const [loginErr,  setLoginErr]  = useState(false);
  const [showAdd,   setShowAdd]   = useState(false);
  const [newItem,   setNewItem]   = useState({ name_tr:"", name_en:"", desc_tr:"", desc_en:"", price:"", image:"", categoryId:"kahve", prepTime:"10" });

  // Contact
  const [cForm, setCForm] = useState({ name:"", email:"", message:"" });
  const [cSent, setCSent] = useState(false);

  // Newsletter
  const [nlEmail, setNlEmail] = useState("");
  const [nlSent,  setNlSent]  = useState(false);

  // Footer click counter (secret admin)
  const footerClicks = useRef(0);
  const footerTimer  = useRef<ReturnType<typeof setTimeout> | null>(null);

  const t = T[language];

  const navigate = useCallback((view: ViewType) => {
    setCurrentView(view);
    setExpandedId(null);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleCatSelect = useCallback((id: string) => {
    setSelectedCat(id);
    setExpandedId(null);
    navigate("menu_items");
  }, [navigate]);

  const handleFooterClick = useCallback(() => {
    footerClicks.current += 1;
    if (footerTimer.current) clearTimeout(footerTimer.current);
    footerTimer.current = setTimeout(() => { footerClicks.current = 0; }, 1500);
    if (footerClicks.current >= 3) { footerClicks.current = 0; navigate("admin_login"); }
  }, [navigate]);

  const handleAdminLogin = () => {
    if (adminUser === "stone" && adminPass === "admin2025") { setIsAuth(true); setLoginErr(false); navigate("admin_dashboard"); }
    else setLoginErr(true);
  };

  const handleLogout = () => { setIsAuth(false); setAdminUser(""); setAdminPass(""); navigate("home"); };

  const handleAddItem = () => {
    if (!newItem.name_tr || !newItem.price) return;
    const item: MenuItem = {
      id: `custom_${Date.now()}`, categoryId: newItem.categoryId,
      name: { tr: newItem.name_tr, en: newItem.name_en || newItem.name_tr },
      description: { tr: newItem.desc_tr, en: newItem.desc_en || newItem.desc_tr },
      price: parseFloat(newItem.price), prepTime: parseInt(newItem.prepTime) || 10,
      imageUrl: newItem.image || "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80",
    };
    setItems(p => [...p, item]);
    setNewItem({ name_tr:"", name_en:"", desc_tr:"", desc_en:"", price:"", image:"", categoryId:"kahve", prepTime:"10" });
    setShowAdd(false);
  };

  const filteredItems = items.filter(i => i.categoryId === selectedCat);
  const currentCat   = categories.find(c => c.id === selectedCat);
  const isAdminView  = currentView === "admin_login" || currentView === "admin_dashboard";

  // Shared input style
  const inputStyle: React.CSSProperties = {
    background: C.surfaceAlt, border: `1px solid ${C.border}`,
    color: C.text, fontSize: "0.85rem", borderRadius: "0.75rem",
    padding: "0.7rem 1rem", width: "100%",
  };

  // ── NAVBAR ──────────────────────────────────────────────────────────────────
  const Navbar = () => (
    <nav className="fixed top-0 left-0 right-0 z-50"
      style={{ background: "rgba(247,246,243,0.94)", backdropFilter: "blur(20px)", borderBottom: `1px solid ${C.border}` }}>
      <div className="max-w-lg mx-auto px-5 h-14 flex items-center justify-between">
        <button onClick={() => navigate("home")}
          style={{ fontFamily:"var(--font-playfair),serif", fontSize:"1.25rem", fontWeight:900, color: C.text, letterSpacing:"-0.02em" }}>
          stone.
        </button>
        <div className="flex items-center gap-4">
          {([["about","nav"] as const, ["menu","nav"] as const, ["contact","nav"] as const]).map(([k]) => {
            const view = k === "menu" ? "menu_categories" : k as ViewType;
            const label = k === "about" ? t.nav.about : k === "menu" ? t.nav.menu : t.nav.contact;
            const active = currentView === view || (k === "menu" && (currentView === "menu_categories" || currentView === "menu_items"));
            return (
              <button key={k} onClick={() => navigate(view)}
                className="text-[11px] font-medium uppercase tracking-wider transition-colors duration-200"
                style={{ color: active ? C.accent : C.muted, borderBottom: active ? `1px solid ${C.accent}` : "1px solid transparent", paddingBottom: "1px" }}>
                {label}
              </button>
            );
          })}
          <button onClick={() => setLanguage(l => l === "tr" ? "en" : "tr")}
            className="flex items-center gap-1 text-[11px] font-semibold rounded-full px-2.5 py-1 transition-all"
            style={{ color: C.accent, border: `1px solid ${C.border}`, background: C.surface }}>
            <Globe size={10} />{language.toUpperCase()}
          </button>
        </div>
      </div>
    </nav>
  );

  // ── FOOTER ──────────────────────────────────────────────────────────────────
  const Footer = () => (
    <footer style={{ background: C.text, color: "#EFEFEF" }}>
      {/* Main footer */}
      <div className="max-w-lg mx-auto px-5 py-12 space-y-10">
        {/* Brand + tagline */}
        <div className="space-y-2">
          <p style={{ fontFamily:"var(--font-playfair),serif", fontSize:"2rem", fontWeight:900, color:"#EFEFEF" }}>stone.</p>
          <p style={{ fontSize:"0.75rem", color:"#888", letterSpacing:"0.15em" }}>{t.footer.tagline}</p>
          <div className="flex gap-1 pt-1">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
              className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors"
              style={{ background:"rgba(255,255,255,0.08)", color:"#888" }}>
              <Camera size={14} />
            </a>
            <a href={`tel:${t.footer.phone}`}
              className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors"
              style={{ background:"rgba(255,255,255,0.08)", color:"#888" }}>
              <Phone size={14} />
            </a>
            <a href={`mailto:hello@stonebodrum.com`}
              className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors"
              style={{ background:"rgba(255,255,255,0.08)", color:"#888" }}>
              <Mail size={14} />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8">
          {/* Quick links */}
          <div className="space-y-3">
            <p style={{ fontSize:"0.6rem", letterSpacing:"0.28em", color:"#555", textTransform:"uppercase", fontWeight:600 }}>
              {language === "tr" ? "Sayfalar" : "Pages"}
            </p>
            {[
              { label: t.nav.about,   view: "about" as ViewType },
              { label: t.nav.menu,    view: "menu_categories" as ViewType },
              { label: t.nav.contact, view: "contact" as ViewType },
            ].map(item => (
              <button key={item.view} onClick={() => navigate(item.view)}
                className="block text-sm transition-colors text-left"
                style={{ color:"#888" }}>
                {item.label}
              </button>
            ))}
          </div>

          {/* Contact info */}
          <div className="space-y-3">
            <p style={{ fontSize:"0.6rem", letterSpacing:"0.28em", color:"#555", textTransform:"uppercase", fontWeight:600 }}>
              {language === "tr" ? "İletişim" : "Contact"}
            </p>
            <div className="space-y-2">
              {[
                { icon: <MapPin size={11}/>, text: t.footer.address },
                { icon: <Phone size={11}/>,  text: t.footer.phone },
                { icon: <Clock size={11}/>,  text: t.footer.hours },
              ].map((row, i) => (
                <div key={i} className="flex items-start gap-2" style={{ color:"#888", fontSize:"0.75rem" }}>
                  <span className="mt-0.5 flex-shrink-0">{row.icon}</span>
                  <span style={{ lineHeight:1.5 }}>{row.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Newsletter */}
        <div className="space-y-2">
          <p style={{ fontSize:"0.85rem", fontWeight:600, color:"#CCCCCC" }}>{t.footer.newsletter}</p>
          <p style={{ fontSize:"0.72rem", color:"#666" }}>{t.footer.newsletterSub}</p>
          <AnimatePresence mode="wait">
            {nlSent ? (
              <motion.p key="sent" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
                style={{ fontSize:"0.75rem", color:"#888" }}>
                ✓ {language === "tr" ? "Abone oldunuz." : "Subscribed."}
              </motion.p>
            ) : (
              <motion.div key="form" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="flex gap-2">
                <input
                  type="email" placeholder={t.footer.placeholder} value={nlEmail}
                  onChange={e => setNlEmail(e.target.value)}
                  className="flex-1 rounded-lg px-3 py-2 text-sm"
                  style={{ background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)", color:"#EFEFEF", fontSize:"0.8rem" }}
                />
                <button
                  onClick={() => { if (nlEmail) { setNlSent(true); setNlEmail(""); } }}
                  className="flex items-center justify-center rounded-lg px-3 transition-colors"
                  style={{ background:"rgba(255,255,255,0.12)", border:"1px solid rgba(255,255,255,0.15)", color:"#EFEFEF" }}>
                  <Send size={14} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ borderTop:"1px solid rgba(255,255,255,0.07)" }} className="px-5 py-4">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <button onClick={handleFooterClick}
            className="text-[10px] transition-colors select-none"
            style={{ color:"#333" }}>
            {t.footer.rights}
          </button>
          <p style={{ fontSize:"0.6rem", color:"#333", letterSpacing:"0.2em", textTransform:"uppercase" }}>Bodrum, TR</p>
        </div>
      </div>
    </footer>
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // HOME
  // ═══════════════════════════════════════════════════════════════════════════
  const HomeView = () => (
    <motion.div key="home" variants={pageVariants} initial="initial" animate="animate" exit="exit">

      {/* ── Hero ── */}
      <section className="relative overflow-hidden" style={{ height:"100svh", minHeight:600 }}>
        {/* Background video */}
        <div className="absolute inset-0 bg-[#0A0A0C]">
          <video
            autoPlay muted loop playsInline
            className="absolute inset-0 w-full h-full object-cover"
            style={{ filter:"brightness(0.38) saturate(0.55)" }}
          >
            <source src="/hero.mp4" type="video/mp4" />
          </video>
          {/* Fallback in case video doesn't load */}
          <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1400&q=80" alt=""
            className="absolute inset-0 w-full h-full object-cover"
            style={{ filter:"brightness(0.35) saturate(0.5)", zIndex:-1 }} />
          {/* Vignette */}
          <div className="absolute inset-0" style={{ background:"linear-gradient(to bottom, rgba(10,10,12,0.45) 0%, rgba(10,10,12,0.05) 40%, rgba(10,10,12,0.65) 80%, rgba(10,10,12,1) 100%)" }} />
          <div className="absolute inset-0" style={{ background:"linear-gradient(to right, rgba(10,10,12,0.35), transparent, rgba(10,10,12,0.35))" }} />
        </div>

        {/* Brand */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 px-6 text-center">
          <motion.h1
            className="text-glow"
            style={{ fontFamily:"var(--font-playfair),serif", fontSize:"clamp(5.5rem, 24vw, 10.5rem)", fontWeight:900, letterSpacing:"-0.025em", lineHeight:1, color:"#F0EEE9" }}
            initial={{ opacity:0, scale:0.82, y:28 }}
            animate={{ opacity:1, scale:1, y:0 }}
            transition={{ duration:1.15, ease: EASE_CURVE }}
          >
            stone.
          </motion.h1>
          <motion.p
            style={{ fontSize:"0.68rem", color:"rgba(240,238,233,0.65)", letterSpacing:"0.2em", textTransform:"uppercase", marginTop:"1.1rem" }}
            initial={{ opacity:0, y:14 }} animate={{ opacity:1, y:0 }}
            transition={{ delay:0.55, duration:0.8 }}>
            {t.hero.tagline}
          </motion.p>
          <motion.button
            onClick={() => navigate("menu_categories")}
            style={{ marginTop:"1.8rem", padding:"0.65rem 2rem", border:"1px solid rgba(240,238,233,0.35)", borderRadius:"9999px", color:"rgba(240,238,233,0.8)", fontSize:"0.68rem", fontWeight:600, letterSpacing:"0.22em", textTransform:"uppercase" }}
            initial={{ opacity:0, y:14 }} animate={{ opacity:1, y:0 }}
            transition={{ delay:0.85, duration:0.8 }}
            whileHover={{ scale:1.05 }} whileTap={{ scale:0.97 }}>
            {t.hero.scroll} <ChevronRight size={10} style={{ display:"inline", marginLeft:4 }} />
          </motion.button>
        </div>

        {/* Scroll hint — FIXED centering with inset-x-0 */}
        <div className="absolute bottom-8 inset-x-0 flex justify-center" style={{ zIndex:10 }}>
          <motion.div
            className="flex flex-col items-center gap-1.5"
            animate={{ y:[0, 7, 0] }}
            transition={{ duration:2.2, repeat:Infinity, ease:"easeInOut" }}>
            <span style={{ fontSize:"0.58rem", letterSpacing:"0.28em", color:"rgba(240,238,233,0.3)", textTransform:"uppercase" }}>
              {t.hero.scroll}
            </span>
            <ChevronDown size={13} style={{ color:"rgba(240,238,233,0.3)" }} />
          </motion.div>
        </div>
      </section>

      {/* ── Review Section ── (animate directly, no whileInView glitch) */}
      <section style={{ background: C.pageBg }} className="py-14 px-5 max-w-lg mx-auto">
        <motion.div
          initial={{ opacity:0, y:24 }}
          animate={{ opacity:1, y:0 }}
          transition={{ delay:0.15, duration:0.6 }}
          className="rounded-2xl p-7 text-center"
          style={{ background: C.surface, border:`1px solid ${C.border}`, boxShadow:"0 2px 24px rgba(0,0,0,0.05)" }}>
          <p style={{ fontSize:"0.62rem", letterSpacing:"0.28em", color: C.accent2, textTransform:"uppercase", marginBottom:"0.35rem" }}>
            {t.review.title}
          </p>
          <p style={{ fontSize:"0.82rem", color: C.muted, marginBottom:"1.5rem" }}>{t.review.sub}</p>

          <StarRating
            selected={selStar}
            onSelect={setSelStar}
            accentColor={C.accent}
            borderColor={C.border}
          />

          <AnimatePresence mode="wait">
            {selStar > 0 && (
              <motion.div key={selStar >= 4 ? "pos":"neg"}
                initial={{ opacity:0, y:10, scale:0.95 }} animate={{ opacity:1, y:0, scale:1 }}
                exit={{ opacity:0, y:-8 }} transition={{ duration:0.28 }}>
                {selStar >= 4 ? (
                  <a href="https://google.com" target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-semibold transition-all"
                    style={{ background: C.text, color:"#F0EEE9", padding:"0.65rem 1.6rem", borderRadius:"9999px", fontSize:"0.8rem" }}>
                    <Star size={12} style={{ fill:"#F0EEE9" }} />
                    {t.review.google}
                  </a>
                ) : (
                  <button onClick={() => navigate("contact")}
                    className="inline-flex items-center gap-2 font-semibold transition-all"
                    style={{ background: C.surfaceAlt, color: C.accent, padding:"0.65rem 1.6rem", borderRadius:"9999px", fontSize:"0.8rem", border:`1px solid ${C.border}` }}>
                    <Mail size={13} />
                    {t.review.contact}
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* ── Teaser tiles ── */}
      <section style={{ background: C.pageBg }} className="px-5 pb-8 max-w-lg mx-auto grid grid-cols-2 gap-3">
        {[
          { label: t.nav.about,  sub: language==="tr" ? "Hikayemiz" : "Our Story",    view:"about" as ViewType,            img:"https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&q=80" },
          { label: t.nav.menu,   sub: language==="tr" ? "6 Kategori" : "6 Categories", view:"menu_categories" as ViewType,  img:"https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=600&q=80" },
        ].map(item => (
          <motion.button key={item.view} onClick={() => navigate(item.view)}
            className="relative overflow-hidden rounded-2xl" style={{ aspectRatio:"1/1" }}
            whileHover={{ scale:1.03 }} whileTap={{ scale:0.96 }}>
            <img src={item.img} alt={item.label} className="absolute inset-0 w-full h-full object-cover"
              style={{ filter:"brightness(0.48) saturate(0.7)" }} />
            <div className="absolute inset-0" style={{ background:"linear-gradient(to top, rgba(10,10,12,0.85) 0%, transparent 60%)" }} />
            <div className="absolute bottom-0 left-0 right-0 p-4 text-left">
              <p style={{ fontSize:"0.58rem", color:"rgba(240,238,233,0.6)", letterSpacing:"0.2em", textTransform:"uppercase", marginBottom:"0.15rem" }}>{item.sub}</p>
              <p style={{ fontSize:"0.9rem", fontWeight:600, color:"#F0EEE9" }}>{item.label}</p>
            </div>
          </motion.button>
        ))}
      </section>

      {/* ── Stats ── */}
      <section style={{ background: C.pageBg }} className="px-5 pb-12 max-w-lg mx-auto">
        <div className="grid grid-cols-3 gap-3">
          {[
            { val:"2019", label: language==="tr" ? "Kuruluş" : "Founded" },
            { val:"150+", label: language==="tr" ? "Ürün"    : "Items"   },
            { val:"4.9★", label: "Google" },
          ].map(s => (
            <motion.div key={s.val}
              initial={{ opacity:0, y:16 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true, amount:0.3 }}
              className="rounded-xl py-5 text-center"
              style={{ background: C.surface, border:`1px solid ${C.border}` }}>
              <p style={{ fontFamily:"var(--font-playfair),serif", fontSize:"1.4rem", fontWeight:900, color: C.accent }}>{s.val}</p>
              <p style={{ fontSize:"0.58rem", color: C.muted, textTransform:"uppercase", letterSpacing:"0.18em", marginTop:"0.2rem" }}>{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Instagram ── */}
      <section style={{ background: C.surface, borderTop:`1px solid ${C.border}` }} className="py-12 px-5 max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-end justify-between mb-5">
          <div>
            <p style={{ fontSize:"0.58rem", letterSpacing:"0.28em", color: C.muted, textTransform:"uppercase", marginBottom:"0.25rem" }}>{t.insta.title}</p>
            <p style={{ fontFamily:"var(--font-playfair),serif", fontSize:"1.6rem", fontWeight:900, color: C.text }}>{t.insta.sub}</p>
          </div>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-semibold rounded-full px-4 py-2 transition-all"
            style={{ border:`1px solid ${C.border}`, color: C.accent, background: C.pageBg }}>
            <Camera size={12} />
            {t.insta.follow}
          </a>
        </div>

        {/*
          ── CANLI INSTAGRAM FEED ──────────────────────────────────────────────
          Seçenek 1 — SnapWidget (ücretsiz, 9 post)
            1. snapwidget.com → "Connect Instagram" → widget oluştur
            2. Aşağıdaki SNAPWIDGET_ID'yi sizin widget ID'nizle değiştirin
            3. Bu placeholder bloğunu kaldırıp iframe'i aktif edin

          <script src="https://snapwidget.com/js/snapwidget.js"></script>
          <iframe
            src="https://snapwidget.com/embed/SNAPWIDGET_ID"
            className="snapwidget-widget"
            allowTransparency={true}
            style={{ border:"none", overflow:"hidden", width:"100%" }}
          />

          Seçenek 2 — LightWidget (ücretsiz)
            lightwidget.com → widget ID alın → aşağıdakine yapıştırın

          Seçenek 3 — Instagram Basic Display API (backend gerekli)
          ─────────────────────────────────────────────────────────────────── */}

        {/* Placeholder grid — widget embed kodu alındığında bu blok ile değiştirilecek */}
        <div className="rounded-2xl overflow-hidden" style={{ border:`1px solid ${C.border}` }}>
          {/* 3×3 image grid placeholder */}
          <div className="grid grid-cols-3">
            {INSTAGRAM_IMGS.map((src, i) => (
              <motion.button
                key={i}
                onClick={() => setLightboxImg(src)}
                className="relative overflow-hidden group"
                style={{ aspectRatio:"1/1" }}
                initial={{ opacity:0, scale:0.95 }}
                whileInView={{ opacity:1, scale:1 }}
                viewport={{ once:true, amount:0.2 }}
                transition={{ delay: i * 0.06 }}
                whileHover={{ scale:1.04 }}
                whileTap={{ scale:0.96 }}
              >
                <img
                  src={src}
                  alt={`${t.insta.sub} post ${i+1}`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  style={{ filter:"brightness(0.9) saturate(0.85)" }}
                />
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                  style={{ background:"rgba(0,0,0,0.35)" }}
                >
                  <Eye size={18} style={{ color:"white" }} />
                </div>
              </motion.button>
            ))}
          </div>

          {/* CTA bar */}
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 py-3.5 transition-colors"
            style={{
              borderTop:`1px solid ${C.border}`,
              fontSize:"0.75rem",
              fontWeight:600,
              color: C.accent2,
              background: C.pageBg,
            }}
          >
            <Camera size={13} />
            {language === "tr" ? `Tüm postları gör — ${t.insta.sub}` : `View all posts — ${t.insta.sub}`}
          </a>
        </div>
      </section>

      {/* ── Location ── */}
      <section style={{ background: C.pageBg }} className="py-12 px-5 max-w-lg mx-auto">
        <p style={{ fontSize:"0.58rem", letterSpacing:"0.28em", color: C.muted, textTransform:"uppercase", marginBottom:"0.25rem" }}>stone.</p>
        <p style={{ fontFamily:"var(--font-playfair),serif", fontSize:"1.6rem", fontWeight:900, color: C.text, marginBottom:"1.25rem" }}>{t.location.title}</p>
        <motion.div
          initial={{ opacity:0, y:16 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true, amount:0.2 }}
          className="rounded-2xl overflow-hidden"
          style={{ border:`1px solid ${C.border}`, background: C.surface }}>
          {/* Real Google Maps embed */}
          <div className="overflow-hidden" style={{ height:160, borderRadius:"1rem 1rem 0 0" }}>
            <MapEmbed height={160} />
          </div>
          {/* Info */}
          <div className="p-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2" style={{ fontSize:"0.82rem", color: C.text }}>
                <MapPin size={13} style={{ color: C.accent2, flexShrink:0 }} />
                {t.contact.address}
              </div>
              <div className="flex items-center gap-2" style={{ fontSize:"0.75rem", color: C.muted }}>
                <Clock size={12} style={{ color: C.accent2, flexShrink:0 }} />
                {t.location.hours}
              </div>
            </div>
            <a href="https://maps.google.com/?q=Bodrum+Beach" target="_blank" rel="noopener noreferrer"
              className="flex-shrink-0 flex items-center gap-1.5 font-semibold rounded-xl px-4 py-2.5 transition-all"
              style={{ background: C.text, color:"#F0EEE9", fontSize:"0.75rem", whiteSpace:"nowrap" }}>
              <Navigation size={12} />
              {t.location.directions}
            </a>
          </div>
        </motion.div>
      </section>
    </motion.div>
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // ABOUT
  // ═══════════════════════════════════════════════════════════════════════════
  const AboutView = () => {
    const gallery = [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80",
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&q=80",
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80",
      "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=600&q=80",
      "https://images.unsplash.com/photo-1559742811-822873691df8?w=600&q=80",
      "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=600&q=80",
    ];
    return (
      <motion.div key="about" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="pt-14 min-h-screen" style={{ background: C.pageBg }}>
        <div className="relative overflow-hidden" style={{ height:260 }}>
          <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80" alt=""
            className="absolute inset-0 w-full h-full object-cover" style={{ filter:"brightness(0.35) saturate(0.5)" }} />
          <div className="absolute inset-0" style={{ background:"linear-gradient(to bottom, rgba(10,10,12,0.2), rgba(247,246,243,1))" }} />
          <div className="absolute bottom-6 left-5 right-5">
            <p style={{ fontSize:"0.58rem", letterSpacing:"0.3em", color: C.accent2, textTransform:"uppercase", marginBottom:"0.25rem" }}>stone.</p>
            <h1 style={{ fontFamily:"var(--font-playfair),serif", fontSize:"2.4rem", fontWeight:900, color: C.text }}>{t.about.title}</h1>
          </div>
        </div>

        <div className="px-5 py-10 max-w-lg mx-auto space-y-6">
          {[t.about.p1, t.about.p2, t.about.p3].map((p, i) => (
            <motion.p key={i} initial={{ opacity:0, x:-16 }} whileInView={{ opacity:1, x:0 }} viewport={{ once:true }}
              transition={{ delay: i*0.1, duration:0.55 }}
              style={{ fontSize:"0.88rem", lineHeight:1.85, color: C.text2 }}>{p}</motion.p>
          ))}
          <motion.blockquote initial={{ opacity:0 }} whileInView={{ opacity:1 }} viewport={{ once:true }}
            style={{ borderLeft:`2px solid ${C.accent}`, paddingLeft:"1.25rem", paddingTop:"0.5rem", paddingBottom:"0.5rem" }}>
            <p style={{ fontFamily:"var(--font-playfair),serif", fontSize:"1.1rem", fontStyle:"italic", color: C.text, lineHeight:1.65 }}>
              {language==="tr" ? "\"Kıyının sesi kahve fincanında yankılanır.\"" : "\"The voice of the shore echoes in a coffee cup.\""}
            </p>
            <p style={{ fontSize:"0.58rem", color: C.muted, marginTop:"0.5rem", letterSpacing:"0.2em" }}>— stone. manifesto</p>
          </motion.blockquote>
        </div>

        <div className="px-5 pb-14 max-w-lg mx-auto">
          <p style={{ fontSize:"0.58rem", letterSpacing:"0.3em", color: C.muted, textTransform:"uppercase", marginBottom:"1rem" }}>{t.about.gallery}</p>
          <div style={{ columns:2, gap:"0.65rem" }}>
            {gallery.map((src, i) => (
              <motion.button key={i} onClick={() => setLightboxImg(src)}
                className="w-full overflow-hidden rounded-xl block" style={{ marginBottom:"0.65rem", breakInside:"avoid" }}
                initial={{ opacity:0, y:16 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ delay: i*0.07 }}
                whileHover={{ scale:1.02 }} whileTap={{ scale:0.97 }}>
                <img src={src} alt={`g${i}`} className="w-full object-cover rounded-xl"
                  style={{ height: i%3===0 ? 170 : 120, filter:"brightness(0.88) saturate(0.75)", display:"block" }} />
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>
    );
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // MENU CATEGORIES
  // ═══════════════════════════════════════════════════════════════════════════
  const MenuCategoriesView = () => (
    <motion.div key="menu_cats" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="pt-14 min-h-screen px-5 py-8 max-w-lg mx-auto" style={{ background: C.pageBg }}>
      <div className="mb-8">
        <p style={{ fontSize:"0.58rem", letterSpacing:"0.3em", color: C.muted, textTransform:"uppercase", marginBottom:"0.3rem" }}>stone.</p>
        <h1 style={{ fontFamily:"var(--font-playfair),serif", fontSize:"2.4rem", fontWeight:900, color: C.text }}>{t.menu.title}</h1>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {categories.map((cat, i) => (
          <motion.button key={cat.id} onClick={() => handleCatSelect(cat.id)}
            className="relative overflow-hidden rounded-2xl group" style={{ aspectRatio:"1/1", background: C.surface, border:`1px solid ${C.border}` }}
            initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.07 }}
            whileHover={{ scale:1.03 }} whileTap={{ scale:0.96 }}>
            <div className="absolute inset-x-0 top-0" style={{ height:"80%" }}>
              <img src={cat.imageUrl} alt={cat.name[language]}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                style={{ filter:"brightness(0.7) saturate(0.75)" }} />
              <div className="absolute inset-0" style={{ background:"linear-gradient(to bottom, transparent 50%, rgba(247,246,243,0.5))" }} />
            </div>
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-center gap-0.5"
              style={{ height:"20%", background: C.surface, borderTop:`1px solid ${C.borderLight}` }}>
              <p style={{ fontSize:"0.78rem", fontWeight:600, color: C.text }}>{cat.name[language]}</p>
              <p style={{ fontSize:"0.55rem", color: C.muted, letterSpacing:"0.15em", textTransform:"uppercase" }}>
                {items.filter(m => m.categoryId === cat.id).length} {language==="tr" ? "ürün" : "items"}
              </p>
            </div>
            <div className="absolute top-2.5 right-2.5 rounded-lg flex items-center justify-center"
              style={{ width:26, height:26, background:"rgba(247,246,243,0.85)", border:`1px solid ${C.border}`, color: C.accent2 }}>
              <CategoryIcon icon={cat.icon} size={12} />
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // MENU ITEMS
  // ═══════════════════════════════════════════════════════════════════════════
  const MenuItemsView = () => (
    <motion.div key="menu_items" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="pt-14 min-h-screen max-w-lg mx-auto" style={{ background: C.pageBg }}>
      <div className="px-5 pt-8 pb-4">
        <button onClick={() => navigate("menu_categories")}
          className="flex items-center gap-1.5 mb-5 transition-colors"
          style={{ fontSize:"0.78rem", color: C.muted }}
          onMouseEnter={e => (e.currentTarget.style.color = C.accent)}
          onMouseLeave={e => (e.currentTarget.style.color = C.muted)}>
          <ChevronLeft size={14} />{t.menu.back}
        </button>
        <p style={{ fontSize:"0.58rem", letterSpacing:"0.3em", color: C.muted, textTransform:"uppercase", marginBottom:"0.25rem" }}>stone. — {t.menu.title}</p>
        <h1 style={{ fontFamily:"var(--font-playfair),serif", fontSize:"2rem", fontWeight:900, color: C.text }}>{currentCat?.name[language]}</h1>
      </div>

      <div className="px-5 pb-14 space-y-2">
        {filteredItems.map((item, i) => (
          <motion.div key={item.id}
            initial={{ opacity:0, y:14 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.06 }}
            className="rounded-2xl overflow-hidden"
            style={{ background: C.surface, border:`1px solid ${C.border}` }}>
            <div className="flex items-center gap-3 p-3.5 cursor-pointer"
              onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}>
              {/* Thumbnail */}
              <motion.button
                className="flex-shrink-0 relative rounded-xl overflow-hidden group"
                style={{ width:64, height:64 }}
                onClick={e => { e.stopPropagation(); setLightboxImg(item.imageUrl); }}
                whileHover={{ scale:1.05 }} whileTap={{ scale:0.92 }}>
                <img src={item.imageUrl} alt={item.name[language]} className="w-full h-full object-cover" style={{ filter:"brightness(0.9)" }} />
                <div className="absolute inset-0 flex items-center justify-center rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background:"rgba(0,0,0,0.3)" }}>
                  <Eye size={14} style={{ color:"white" }} />
                </div>
              </motion.button>

              {/* Name + accordion */}
              <div className="flex-1 min-w-0">
                <p style={{ fontSize:"0.85rem", fontWeight:600, color: C.text }} className="truncate">{item.name[language]}</p>
                <AnimatePresence initial={false}>
                  {expandedId === item.id && (
                    <motion.div key="acc" initial={{ height:0, opacity:0 }} animate={{ height:"auto", opacity:1 }}
                      exit={{ height:0, opacity:0 }} transition={{ duration:0.32, ease: EASE_CURVE }} style={{ overflow:"hidden" }}>
                      <p style={{ fontSize:"0.74rem", color: C.text2, lineHeight:1.6, marginTop:"0.4rem" }}>{item.description[language]}</p>
                      <p style={{ fontSize:"0.68rem", color: C.accent2, marginTop:"0.3rem" }}>⏳ {item.prepTime} {t.menu.prep}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Price + chevron */}
              <div className="flex-shrink-0 flex flex-col items-end gap-1">
                <span style={{ fontSize:"0.85rem", fontWeight:700, color: C.accent }}>₺{item.price}</span>
                <motion.div animate={{ rotate: expandedId === item.id ? 180 : 0 }} transition={{ duration:0.26, ease: EASE_CURVE }}>
                  <ChevronDown size={13} style={{ color: C.border }} />
                </motion.div>
              </div>
            </div>
          </motion.div>
        ))}
        {filteredItems.length === 0 && (
          <div className="text-center py-20">
            <p style={{ fontSize:"0.85rem", color: C.muted }}>{language==="tr" ? "Bu kategoride ürün yok." : "No items yet."}</p>
          </div>
        )}
      </div>
    </motion.div>
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // CONTACT
  // ═══════════════════════════════════════════════════════════════════════════
  const ContactView = () => (
    <motion.div key="contact" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="pt-14 min-h-screen px-5 py-8 max-w-lg mx-auto" style={{ background: C.pageBg }}>
      <div className="mb-8">
        <p style={{ fontSize:"0.58rem", letterSpacing:"0.3em", color: C.muted, textTransform:"uppercase", marginBottom:"0.3rem" }}>stone.</p>
        <h1 style={{ fontFamily:"var(--font-playfair),serif", fontSize:"2.4rem", fontWeight:900, color: C.text }}>{t.contact.title}</h1>
      </div>

      <div className="space-y-3 mb-8">
        {[
          { Icon: MapPin, text: t.contact.address },
          { Icon: Phone,  text: t.contact.phone },
          { Icon: Mail,   text: t.contact.email_addr },
          { Icon: Clock,  text: t.contact.hours },
        ].map(({ Icon, text }, i) => (
          <motion.div key={i} initial={{ opacity:0, x:-14 }} animate={{ opacity:1, x:0 }} transition={{ delay: i*0.08 }}
            className="flex items-center gap-3" style={{ fontSize:"0.82rem", color: C.text2 }}>
            <Icon size={14} style={{ color: C.accent2, flexShrink:0 }} />{text}
          </motion.div>
        ))}
      </div>

      {/* Real Google Maps embed */}
      <motion.div initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.35 }}
        className="overflow-hidden rounded-2xl mb-8"
        style={{ border:`1px solid ${C.border}` }}>
        <MapEmbed height={200} />
      </motion.div>

      {/* Form */}
      <motion.form initial={{ opacity:0, y:22 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.45 }}
        onSubmit={e => { e.preventDefault(); setCSent(true); setCForm({name:"",email:"",message:""}); setTimeout(() => setCSent(false), 4000); }}
        className="rounded-2xl p-6 space-y-4"
        style={{ background: C.surface, border:`1px solid ${C.border}` }}>
        {(["name","email"] as const).map(k => (
          <input key={k} type={k === "email" ? "email" : "text"}
            placeholder={t.contact[k]} value={cForm[k]}
            onChange={e => setCForm(f => ({ ...f, [k]: e.target.value }))} required
            style={inputStyle} />
        ))}
        <textarea placeholder={t.contact.message} value={cForm.message}
          onChange={e => setCForm(f => ({ ...f, message: e.target.value }))} required rows={4}
          style={{ ...inputStyle, resize:"none" }} />
        <motion.button type="submit"
          className="w-full flex items-center justify-center gap-2 font-semibold rounded-xl py-3"
          style={{ background: C.text, color:"#F0EEE9", fontSize:"0.85rem" }}
          whileHover={{ scale:1.01 }} whileTap={{ scale:0.97 }}>
          <Send size={14} />{t.contact.send}
        </motion.button>
        <AnimatePresence>
          {cSent && (
            <motion.p initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
              className="text-center font-medium" style={{ fontSize:"0.75rem", color:"#22863a" }}>
              ✓ {language==="tr" ? "Mesajınız gönderildi!" : "Message sent!"}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.form>
    </motion.div>
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // ADMIN LOGIN
  // ═══════════════════════════════════════════════════════════════════════════
  const AdminLoginView = () => (
    <motion.div key="admin_login" variants={pageVariants} initial="initial" animate="animate" exit="exit"
      className="min-h-screen flex items-center justify-center px-5" style={{ background:"#0A0A0C" }}>
      <div className="w-full" style={{ maxWidth:360 }}>
        <motion.div className="rounded-2xl p-8 space-y-6"
          style={{ background:"rgba(22,22,24,0.95)", border:"1px solid rgba(255,255,255,0.08)", backdropFilter:"blur(40px)" }}
          initial={{ scale:0.93, opacity:0 }} animate={{ scale:1, opacity:1 }} transition={{ duration:0.45, ease: EASE_CURVE }}>
          <div className="text-center">
            <p style={{ fontFamily:"var(--font-playfair),serif", fontSize:"2rem", fontWeight:900, color:"#F0EEE9", marginBottom:"0.2rem" }}>stone.</p>
            <p style={{ fontSize:"0.58rem", letterSpacing:"0.3em", color:"#555", textTransform:"uppercase" }}>{t.admin.login}</p>
          </div>
          <div className="space-y-3">
            <div className="relative">
              <User size={13} className="absolute" style={{ left:"1rem", top:"50%", transform:"translateY(-50%)", color:"#555" }} />
              <input type="text" placeholder={t.admin.username} value={adminUser}
                onChange={e => setAdminUser(e.target.value)} onKeyDown={e => e.key==="Enter" && handleAdminLogin()}
                style={{ width:"100%", background:"#0D0D0F", border:"1px solid #1E1E22", color:"#F0EEE9", fontSize:"0.85rem", borderRadius:"0.75rem", padding:"0.7rem 1rem 0.7rem 2.5rem" }} />
            </div>
            <div className="relative">
              <Lock size={13} className="absolute" style={{ left:"1rem", top:"50%", transform:"translateY(-50%)", color:"#555" }} />
              <input type={showPass ? "text" : "password"} placeholder={t.admin.password} value={adminPass}
                onChange={e => setAdminPass(e.target.value)} onKeyDown={e => e.key==="Enter" && handleAdminLogin()}
                style={{ width:"100%", background:"#0D0D0F", border:"1px solid #1E1E22", color:"#F0EEE9", fontSize:"0.85rem", borderRadius:"0.75rem", padding:"0.7rem 2.8rem 0.7rem 2.5rem" }} />
              <button type="button" onClick={() => setShowPass(s => !s)}
                className="absolute" style={{ right:"1rem", top:"50%", transform:"translateY(-50%)", color:"#555" }}>
                {showPass ? <EyeOff size={13} /> : <Eye size={13} />}
              </button>
            </div>
          </div>
          <AnimatePresence>
            {loginErr && (
              <motion.p initial={{ opacity:0, y:-6 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
                className="text-center" style={{ fontSize:"0.75rem", color:"#ef4444" }}>{t.admin.wrong}</motion.p>
            )}
          </AnimatePresence>
          <motion.button onClick={handleAdminLogin} className="w-full rounded-xl py-3 font-semibold"
            style={{ background:"#3D3D3D", color:"#F0EEE9", fontSize:"0.85rem" }}
            whileHover={{ scale:1.01 }} whileTap={{ scale:0.97 }}>{t.admin.enter}</motion.button>
          <button onClick={() => navigate("home")} className="w-full text-center transition-colors"
            style={{ fontSize:"0.72rem", color:"#444" }}>
            ← {language==="tr" ? "Ana Sayfaya Dön" : "Back to Home"}
          </button>
        </motion.div>
        <p className="text-center mt-3" style={{ fontSize:"0.58rem", color:"#1E1E1E" }}>stone / admin2025</p>
      </div>
    </motion.div>
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // ADMIN DASHBOARD
  // ═══════════════════════════════════════════════════════════════════════════
  const AdminDashboardView = () => {
    if (!isAuth) { navigate("admin_login"); return null; }
    return (
      <motion.div key="admin_dash" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen max-w-lg mx-auto" style={{ background: C.pageBg }}>
        <div className="sticky top-0 z-50 px-5 flex items-center justify-between"
          style={{ height:56, background:"rgba(247,246,243,0.94)", backdropFilter:"blur(20px)", borderBottom:`1px solid ${C.border}` }}>
          <p style={{ fontFamily:"var(--font-playfair),serif", fontSize:"1.1rem", fontWeight:900, color: C.text }}>
            stone. <span style={{ fontFamily:"var(--font-inter),sans-serif", fontSize:"0.58rem", fontWeight:400, color: C.accent2, letterSpacing:"0.2em", textTransform:"uppercase" }}>ADMIN</span>
          </p>
          <button onClick={handleLogout} className="flex items-center gap-1.5 transition-colors"
            style={{ fontSize:"0.75rem", color: C.muted }}>
            <LogOut size={13} />{t.admin.logout}
          </button>
        </div>

        <div className="px-5 py-8 space-y-6">
          <div>
            <p style={{ fontSize:"0.58rem", letterSpacing:"0.3em", color: C.muted, textTransform:"uppercase", marginBottom:"0.3rem" }}>{t.admin.dashboard}</p>
            <h1 style={{ fontFamily:"var(--font-playfair),serif", fontSize:"2rem", fontWeight:900, color: C.text }}>{t.admin.products}</h1>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { val: items.length, label: language==="tr" ? "Toplam" : "Total" },
              { val: categories.length, label: language==="tr" ? "Kategori" : "Categories" },
              { val: items.filter(i => i.id.startsWith("custom")).length, label: language==="tr" ? "Eklenen" : "Added" },
            ].map(s => (
              <div key={s.label} className="rounded-xl py-4 text-center"
                style={{ background: C.surface, border:`1px solid ${C.border}` }}>
                <p style={{ fontFamily:"var(--font-playfair),serif", fontSize:"1.4rem", fontWeight:900, color: C.accent }}>{s.val}</p>
                <p style={{ fontSize:"0.55rem", color: C.muted, textTransform:"uppercase", letterSpacing:"0.15em", marginTop:"0.2rem" }}>{s.label}</p>
              </div>
            ))}
          </div>

          <motion.button onClick={() => setShowAdd(v => !v)}
            className="w-full flex items-center justify-center gap-2 rounded-xl py-3 font-semibold transition-all"
            style={{ border:`1px solid ${C.border}`, color: C.accent, fontSize:"0.82rem", background: showAdd ? C.surfaceAlt : C.surface }}
            whileTap={{ scale:0.97 }}>
            <Plus size={15} />{t.admin.add}
          </motion.button>

          <AnimatePresence>
            {showAdd && (
              <motion.div initial={{ height:0, opacity:0 }} animate={{ height:"auto", opacity:1 }}
                exit={{ height:0, opacity:0 }} transition={{ duration:0.32, ease: EASE_CURVE }} style={{ overflow:"hidden" }}>
                <div className="rounded-2xl p-5 space-y-3" style={{ background: C.surface, border:`1px solid ${C.border}` }}>
                  <p style={{ fontSize:"0.6rem", letterSpacing:"0.22em", color: C.accent2, textTransform:"uppercase", fontWeight:600 }}>{t.admin.add}</p>
                  {[
                    { ph:`${t.admin.name} (TR)`, k:"name_tr" },
                    { ph:`${t.admin.name} (EN)`, k:"name_en" },
                    { ph:`${t.admin.desc} (TR)`, k:"desc_tr" },
                    { ph:`${t.admin.desc} (EN)`, k:"desc_en" },
                  ].map(({ ph, k }) => (
                    <input key={k} placeholder={ph} value={newItem[k as keyof typeof newItem]}
                      onChange={e => setNewItem(n => ({ ...n, [k]: e.target.value }))}
                      style={inputStyle} />
                  ))}
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder={t.admin.price} type="number" value={newItem.price}
                      onChange={e => setNewItem(n => ({ ...n, price: e.target.value }))} style={inputStyle} />
                    <input placeholder={t.admin.prepTime} type="number" value={newItem.prepTime}
                      onChange={e => setNewItem(n => ({ ...n, prepTime: e.target.value }))} style={inputStyle} />
                  </div>
                  <select value={newItem.categoryId} onChange={e => setNewItem(n => ({ ...n, categoryId: e.target.value }))} style={inputStyle}>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name[language]}</option>)}
                  </select>
                  <input placeholder={t.admin.image} value={newItem.image}
                    onChange={e => setNewItem(n => ({ ...n, image: e.target.value }))} style={inputStyle} />
                  <div className="flex gap-3">
                    <motion.button onClick={handleAddItem} className="flex-1 rounded-xl py-2.5 font-semibold"
                      style={{ background: C.text, color:"#F0EEE9", fontSize:"0.82rem" }} whileTap={{ scale:0.97 }}>
                      {t.admin.save}
                    </motion.button>
                    <button onClick={() => setShowAdd(false)} className="flex-1 rounded-xl py-2.5"
                      style={{ border:`1px solid ${C.border}`, color: C.text2, fontSize:"0.82rem" }}>
                      {t.admin.cancel}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-4">
            {categories.map(cat => {
              const catItems = items.filter(i => i.categoryId === cat.id);
              if (!catItems.length) return null;
              return (
                <div key={cat.id}>
                  <p style={{ fontSize:"0.58rem", letterSpacing:"0.25em", color: C.accent2, textTransform:"uppercase", fontWeight:600, marginBottom:"0.6rem", paddingTop:"0.5rem" }}>
                    {cat.name[language]}
                  </p>
                  <div className="space-y-2">
                    {catItems.map(item => (
                      <motion.div key={item.id} layout initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0, x:16 }}
                        className="rounded-xl p-3 flex items-center gap-3"
                        style={{ background: C.surface, border:`1px solid ${C.border}` }}>
                        <img src={item.imageUrl} alt={item.name[language]} className="rounded-lg object-cover flex-shrink-0"
                          style={{ width:40, height:40, filter:"brightness(0.9)" }} />
                        <div className="flex-1 min-w-0">
                          <p style={{ fontSize:"0.82rem", fontWeight:600, color: C.text }} className="truncate">{item.name[language]}</p>
                          <p style={{ fontSize:"0.72rem", color: C.accent2 }}>₺{item.price}</p>
                        </div>
                        <button onClick={() => setItems(p => p.filter(i => i.id !== item.id))}
                          className="flex items-center justify-center rounded-lg transition-all flex-shrink-0"
                          style={{ width:32, height:32, border:"1px solid rgba(239,68,68,0.2)", color:"rgba(239,68,68,0.5)" }}>
                          <Trash2 size={13} />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <button onClick={() => navigate("home")} className="w-full flex items-center justify-center gap-2 py-4 transition-colors"
            style={{ fontSize:"0.72rem", color: C.muted }}>
            <Eye size={12} />{language==="tr" ? "Siteyi Görüntüle" : "View Site"}
          </button>
        </div>
      </motion.div>
    );
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // ROOT
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div className="relative min-h-screen" style={{ background: C.pageBg }}>
      <div aria-hidden="true" className="grain-overlay" />
      {!isAdminView && <Navbar />}

      <main>
        <AnimatePresence mode="wait">
          {currentView === "home"             && <HomeView key="home" />}
          {currentView === "about"            && <AboutView key="about" />}
          {currentView === "menu_categories"  && <MenuCategoriesView key="menu_categories" />}
          {currentView === "menu_items"       && <MenuItemsView key="menu_items" />}
          {currentView === "contact"          && <ContactView key="contact" />}
          {currentView === "admin_login"      && <AdminLoginView key="admin_login" />}
          {currentView === "admin_dashboard"  && <AdminDashboardView key="admin_dashboard" />}
        </AnimatePresence>
      </main>

      {!isAdminView && <Footer />}

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxImg && (
          <motion.div className="fixed inset-0 flex items-center justify-center p-6" style={{ zIndex:9999 }}
            initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            onClick={() => setLightboxImg(null)}>
            <motion.div className="absolute inset-0" style={{ background:"rgba(0,0,0,0.88)", backdropFilter:"blur(16px)" }} />
            <motion.div className="relative" style={{ zIndex:1 }}
              initial={{ opacity:0, scale:0.88 }} animate={{ opacity:1, scale:1, transition:{ duration:0.3, ease: EASE_CURVE } }}
              exit={{ opacity:0, scale:0.93 }}
              onClick={e => e.stopPropagation()}>
              <img src={lightboxImg} alt="preview"
                style={{ maxWidth:"88vw", maxHeight:"80vh", borderRadius:"1.25rem", objectFit:"contain", boxShadow:"0 30px 80px rgba(0,0,0,0.7)", display:"block" }} />
              <button onClick={() => setLightboxImg(null)}
                className="absolute flex items-center justify-center rounded-full transition-colors"
                style={{ top:-14, right:-14, width:36, height:36, background: C.surface, border:`1px solid ${C.border}`, color: C.text, boxShadow:"0 4px 16px rgba(0,0,0,0.2)" }}>
                <X size={15} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
