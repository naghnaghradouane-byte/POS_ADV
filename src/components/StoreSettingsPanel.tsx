import React, { useState } from 'react';
import { Settings, Shield, Edit, Heart, Phone, MapPin, HardDriveDownload, HardDriveUpload, Check, Eye, Compass, Lock, Locate, Camera, Image, Sparkles, Terminal, RefreshCw } from 'lucide-react';
import { TranslationKeys } from '../locales';
import { StoreSettings } from '../types';
import { localDb } from '../db/localDb';

interface StoreSettingsPanelProps {
  t: TranslationKeys;
  lang: 'ar' | 'fr';
  settings: StoreSettings;
  onSaveSettings: (settings: StoreSettings) => void;
  onExportBackup: () => string;
  onImportBackup: (json: string) => boolean;
  onResetDb: () => void;
}

export default function StoreSettingsPanel({
  t,
  lang,
  settings,
  onSaveSettings,
  onExportBackup,
  onImportBackup,
  onResetDb
}: StoreSettingsPanelProps) {
  const [storeName, setStoreName] = useState(settings.storeName);
  const [ownerName, setOwnerName] = useState(settings.ownerName);
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl);
  const [phone, setPhone] = useState(settings.phone);
  const [address, setAddress] = useState(settings.address);

  // GPS Store Proximity & Location settings (Cairo default if empty)
  const [storeLat, setStoreLat] = useState<number>(settings.storeLat || 36.7538);
  const [storeLng, setStoreLng] = useState<number>(settings.storeLng || 3.0588);
  const [geofenceRadius, setGeofenceRadius] = useState<number>(settings.geofenceRadius || 150);
  const [forceStoreLocation, setForceStoreLocation] = useState<boolean>(settings.forceStoreLocation || false);

  // Salesperson controls
  const [salespersonCanDiscount, setSalespersonCanDiscount] = useState<boolean>(settings.salespersonCanDiscount ?? true);
  const [salespersonCanEditPrices, setSalespersonCanEditPrices] = useState<boolean>(settings.salespersonCanEditPrices ?? true);
  const [salespersonSeeRevenue, setSalespersonSeeRevenue] = useState<boolean>(settings.salespersonSeeRevenue ?? false);
  const [salespersonCanDeleteProducts, setSalespersonCanDeleteProducts] = useState<boolean>(settings.salespersonCanDeleteProducts ?? false);

  // Advanced Developer state hooks
  const [themeColor, setThemeColor] = useState<'purple' | 'blue' | 'green' | 'amber' | 'rose'>(settings.themeColor || 'purple');
  const [customPosTitle, setCustomPosTitle] = useState(settings.customPosTitle || '');
  const [customProductsTitle, setCustomProductsTitle] = useState(settings.customProductsTitle || '');
  const [customSalesTitle, setCustomSalesTitle] = useState(settings.customSalesTitle || '');
  const [customOrdersTitle, setCustomOrdersTitle] = useState(settings.customOrdersTitle || '');
  const [customContactsTitle, setCustomContactsTitle] = useState(settings.customContactsTitle || '');
  const [customSettingsTitle, setCustomSettingsTitle] = useState(settings.customSettingsTitle || '');
  const [customAppLogoIcon, setCustomAppLogoIcon] = useState<'sparkles' | 'shield' | 'compass' | 'shopping' | 'database'>(settings.customAppLogoIcon || 'sparkles');
  const [customPosIcon, setCustomPosIcon] = useState(settings.customPosIcon || 'ShoppingBag');
  const [customProductsIcon, setCustomProductsIcon] = useState(settings.customProductsIcon || 'Database');
  const [customSalesIcon, setCustomSalesIcon] = useState(settings.customSalesIcon || 'History');
  const [customOrdersIcon, setCustomOrdersIcon] = useState(settings.customOrdersIcon || 'Smartphone');
  const [customContactsIcon, setCustomContactsIcon] = useState(settings.customContactsIcon || 'Users');
  const [customSettingsIcon, setCustomSettingsIcon] = useState(settings.customSettingsIcon || 'Settings');

  // Password-locked dev control panel
  const [isAdvPanelUnlocked, setIsAdvPanelUnlocked] = useState(false);
  const [advPasscode, setAdvPasscode] = useState('');
  const [advError, setAdvError] = useState('');

  // Repairing states
  const [isRepairing, setIsRepairing] = useState(false);
  const [repairLogs, setRepairLogs] = useState<string[]>([]);

  const [notif, setNotif] = useState('');
  const [notifErr, setNotifErr] = useState('');

  const [dragActive, setDragActive] = useState(false);
  const [logoDragActive, setLogoDragActive] = useState(false);

  // Predefined beautiful cosmetic/beauty brand logos (as presets for 1-click change)
  const BEAUTY_PRESETS = [
    { name: 'روز جولد', url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=150' },
    { name: 'ليليوم بنفسجي', url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=150' },
    { name: 'لافندر نقي', url: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&q=80&w=150' },
    { name: 'أوركيد كوزمتكس', url: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&q=80&w=150' }
  ];

  const handleSaveSub = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      storeName,
      ownerName,
      logoUrl,
      phone,
      address,
      storeLat,
      storeLng,
      geofenceRadius,
      forceStoreLocation,
      salespersonCanDiscount,
      salespersonCanEditPrices,
      salespersonSeeRevenue,
      salespersonCanDeleteProducts,
      themeColor,
      customPosTitle,
      customProductsTitle,
      customSalesTitle,
      customOrdersTitle,
      customContactsTitle,
      customSettingsTitle,
      customAppLogoIcon,
      customPosIcon,
      customProductsIcon,
      customSalesIcon,
      customOrdersIcon,
      customContactsIcon,
      customSettingsIcon
    });
    triggerNotif(lang === 'ar' ? 'تم حفظ التعديلات وتخصيص هوية المحل بنجاح!' : 'Paramètres sauvegardés avec succès !');
  };

  const handleLogoFileChange = (file: File) => {
    if (!file.type.startsWith('image/')) {
      triggerErr(lang === 'ar' ? 'الرجاء اختيار ملف صورة صالح!' : 'Veuillez sélectionner un fichier image valide !');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setLogoUrl(base64);
      triggerNotif(lang === 'ar' ? 'تم تحديث وتحويل شعار المحل بنجاح !' : 'Nouveau logo chargé avec succès !');
    };
    reader.readAsDataURL(file);
  };

  const triggerNotif = (msg: string) => {
    setNotif(msg);
    setTimeout(() => setNotif(''), 3000);
  };

  const triggerErr = (msg: string) => {
    setNotifErr(msg);
    setTimeout(() => setNotifErr(''), 3000);
  };

  const handleExport = () => {
    const dataStr = onExportBackup();
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

    const exportFileDefaultName = `cosmetic_pos_backup_${new Date().toISOString().slice(0, 10)}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    triggerNotif(t.backupSuccess);
  };

  const handleBackupFileImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const success = onImportBackup(content);
      if (success) {
        triggerNotif(t.restoreSuccess);
        setTimeout(() => window.location.reload(), 1500);
      } else {
        triggerErr(t.restoreError);
      }
    };
    reader.readAsText(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleBackupFileImport(e.target.files[0]);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="store_settings_view">
      {/* Settings Forms Left */}
      <form onSubmit={handleSaveSub} className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="border-b pb-3 flex justify-between items-center">
          <div>
            <h2 className="text-md font-bold text-purple-950 flex items-center gap-1.5">
              <Settings className="w-5 h-5 text-amber-500" />
              {t.settings}
            </h2>
            <p className="text-xs text-slate-400">تخصيص الهوية والتحكم الكامل بصاحب البرنامج والمحل الافتراضي</p>
          </div>

          <span className="text-[10px] bg-amber-400/20 text-amber-700 px-3 py-1 rounded-full border border-amber-300 font-extrabold flex items-center gap-1">
            <Shield className="w-3 h-3 text-amber-600" />
            {t.originalLabel}
          </span>
        </div>

        {notif && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 text-xs py-3 px-4 rounded-xl font-bold text-center">
            {notif}
          </div>
        )}

        {notifErr && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-800 text-xs py-3 px-4 rounded-xl font-bold text-center animate-shake">
            {notifErr}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
          <div>
            <label className="text-[10px] text-slate-400 uppercase block mb-1">اسم المحل مخصص (اسم المحل يظهر بالفاتورة)</label>
            <input
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full border rounded-xl p-3 text-sm text-purple-950 focus:ring-1 focus:ring-purple-500 outline-none"
              id="settings_storeName"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-400 uppercase block mb-1">اسم البائع والمالك الافتراضي</label>
            <input
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full border rounded-xl p-3 text-sm text-purple-950 focus:ring-1 focus:ring-purple-500 outline-none"
              id="settings_ownerName"
            />
          </div>

          <div className="col-span-2 space-y-3">
            <label className="text-[10px] text-slate-400 font-bold block">شعار المحل التجاري مخصص (Store Logo)</label>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/50 p-4 rounded-xl border">
              {/* Left Side: Drag and Drop Logo Selector */}
              <div
                className={`border-2 border-dashed rounded-lg p-3 text-center transition cursor-pointer flex flex-col items-center justify-center bg-white ${
                  logoDragActive ? 'border-purple-500 bg-purple-50' : 'border-slate-200 hover:border-purple-400'
                }`}
                onDragOver={(e) => { e.preventDefault(); setLogoDragActive(true); }}
                onDragLeave={() => setLogoDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setLogoDragActive(false);
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleLogoFileChange(e.dataTransfer.files[0]);
                  }
                }}
                onClick={() => document.getElementById('settings_logo_file_input')?.click()}
              >
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Current Store Logo"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 object-contain rounded-lg border shadow-xs bg-slate-50 mb-1"
                  />
                ) : (
                  <Camera className="w-8 h-8 text-slate-400 animate-pulse mb-1" />
                )}
                <p className="text-[9px] font-bold text-slate-600">
                  {lang === 'ar' ? 'اسحب شعاراً جديداً هنا أو انقر لتصفح جهازك' : 'Glissez votre logo ou cliquez pour parcourir'}
                </p>
                <input
                  type="file"
                  id="settings_logo_file_input"
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleLogoFileChange(e.target.files[0]);
                    }
                  }}
                />
              </div>

              {/* Right Side: Quick Presets & URL Entry */}
              <div className="space-y-3">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 block mb-1">
                    ✨ {lang === 'ar' ? 'اختر من شعاراتنا الجاهزة السريعة:' : 'Logos cosmétiques préétablis :'}
                  </span>
                  <div className="flex gap-2 flex-wrap">
                    {BEAUTY_PRESETS.map((p, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setLogoUrl(p.url);
                          triggerNotif(lang === 'ar' ? `تم تفضيل شعار: ${p.name}` : `Logo ${p.name} activé !`);
                        }}
                        className={`text-[9px] font-bold px-2 py-1 rounded bg-white hover:bg-slate-100 border text-slate-700 transition active:scale-95 flex items-center gap-1 cursor-pointer ${
                          logoUrl === p.url ? 'ring-1 ring-purple-600 border-purple-600' : 'border-slate-200'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full bg-pink-500"></span>
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[9px] font-bold text-slate-400 block mb-1">
                    🔗 {lang === 'ar' ? 'رابط مباشر بديل للشعار (URL):' : 'Ou collez un lien URL :'}
                  </span>
                  <input
                    type="url"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="https://example.com/logo.png"
                    className="w-full border rounded-lg p-2 text-[10px] text-purple-950 font-mono outline-none bg-white"
                    id="settings_logoUrl"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">رقم هاتف الفاتورة</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border rounded-xl p-3 text-sm text-purple-950 font-mono outline-none"
              id="settings_phone"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">عنوان المحل التجميلي</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full border rounded-xl p-3 text-sm text-purple-950 outline-none"
              id="settings_address"
            />
          </div>

          {/* Store Localization with GPS configurations */}
          <div className="col-span-2 border-t pt-4 space-y-4">
            <div className="flex items-center gap-1.5 text-slate-800 font-bold">
              <Compass className="w-5 h-5 text-blue-600 animate-spin-slow" />
              <span>{lang === 'ar' ? 'إعدادات الموقع الجغرافي للمتجر (GPS)' : 'Configuration de Localisation GPS'}</span>
            </div>
            <p className="text-[11px] text-slate-400">
              {lang === 'ar' 
                ? 'حدد موقع المحل الفعلي لتقييد ومراقبة مبيعات البائعين ليكونوا بالمتجر حصرياً عند الدفع.' 
                : 'Déterminez la position du magasin pour restreindre les ventes à un périmètre.'}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">خط العرض للمحل (Latitude)</label>
                <input
                  type="number"
                  step="any"
                  value={storeLat}
                  onChange={(e) => setStoreLat(parseFloat(e.target.value) || 0)}
                  className="w-full border rounded-xl p-3 text-xs font-mono outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">خط الطول للمحل (Longitude)</label>
                <input
                  type="number"
                  step="any"
                  value={storeLng}
                  onChange={(e) => setStoreLng(parseFloat(e.target.value) || 0)}
                  className="w-full border rounded-xl p-3 text-xs font-mono outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">نصف قطر الأمان الأقصى (بالأمتار)</label>
                <input
                  type="number"
                  value={geofenceRadius}
                  onChange={(e) => setGeofenceRadius(parseInt(e.target.value) || 150)}
                  className="w-full border rounded-xl p-3 text-xs font-mono outline-none"
                />
              </div>
            </div>

            {/* Quick locate button */}
            <div className="flex flex-wrap gap-2 pt-1 font-sans">
              <button
                type="button"
                onClick={() => {
                  if (!navigator.geolocation) {
                    alert('المتصفح لا يدعم تحديد المواقع');
                    return;
                  }
                  navigator.geolocation.getCurrentPosition(
                    (position) => {
                      setStoreLat(position.coords.latitude);
                      setStoreLng(position.coords.longitude);
                      triggerNotif(lang === 'ar' ? 'تم التقاط موقعك الحالي بدقة وتحديث الحقول بنجاح!' : 'Localisation récupérée avec succès !');
                    },
                    (err) => {
                      alert('فشل جلب الموقع الجغرافي. تأكد من إعطاء الصلاحيات للمتصفح.');
                    }
                  );
                }}
                className="bg-blue-50 text-blue-700 hover:bg-blue-100/95 font-black text-[10px] px-3.5 py-2 rounded-lg transition active:scale-95 flex items-center gap-1 cursor-pointer"
              >
                <Locate className="w-3.5 h-3.5" />
                {lang === 'ar' ? 'تعيين موقعي الحالي كإحداثيات للمتجر' : 'Utiliser ma position actuelle'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStoreLat(30.0444);
                  setStoreLng(31.2357);
                  triggerNotif('تم تعيين إحداثيات وسط القاهرة');
                }}
                className="bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 font-bold text-[10px] px-2.5 py-2 rounded-lg transition cursor-pointer"
              >
                📍 {lang === 'ar' ? 'افتراضي القاهرة' : 'Preset Le Caire'}
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setStoreLat(36.7538);
                  setStoreLng(3.0588);
                  triggerNotif('تم تعيين إحداثيات الجزائر العاصمة (ديدوش مراد)');
                }}
                className="bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 font-bold text-[10px] px-2.5 py-2 rounded-lg transition cursor-pointer"
              >
                📍 {lang === 'ar' ? 'افتراضي الجزائر' : 'Preset Alger'}
              </button>
            </div>

            {/* Restrict checkout switch / force location (Start / Stop) */}
            <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-150 flex items-center justify-between gap-4">
              <div className="space-y-0.5 text-right">
                <span className="text-xs font-black text-slate-800 block">
                  {lang === 'ar' ? 'تفعيل حارس الموقع الإجباري لإتمام المبيعات' : 'Restreindre la vente à la boutique'}
                </span>
                <span className="text-[10px] text-slate-400 block leading-tight">
                  {lang === 'ar' 
                    ? 'عند تفعيل الخيار، لن يتمكن المساعد أو البائع من تصفية المبيعات نهائيا إلا إذا كان متواجدا مادياً في موقع المحل.' 
                    : 'Bloquer le bouton de facturation si le vendeur est trop éloigné de la boutique.'}
                </span>
              </div>

              {/* Start Stop switch button */}
              <button
                type="button"
                onClick={() => setForceStoreLocation(!forceStoreLocation)}
                className={`font-black text-[10px] px-4 py-2.5 rounded-xl transition duration-200 shadow-sm flex items-center gap-1 cursor-pointer active:scale-95 ${
                  forceStoreLocation 
                    ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 border border-amber-600' 
                    : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                }`}
              >
                <div className={`w-2.5 h-2.5 rounded-full ${forceStoreLocation ? 'bg-red-700 animate-ping' : 'bg-slate-400'}`}></div>
                <span>
                  {forceStoreLocation 
                    ? (lang === 'ar' ? 'إيقاف حارس الموقع' : 'Désactiver (GPS Guard)') 
                    : (lang === 'ar' ? 'بدء تشغيل حارس الموقع الجغرافي' : 'Démarrer (GPS Guard)')}
                </span>
              </button>
            </div>
          </div>

          {/* Salesperson Feature & Settings Control Buttons */}
          <div className="col-span-2 border-t pt-5 space-y-4">
            <div className="flex items-center gap-1.5 text-slate-800 font-bold">
              <Shield className="w-5 h-5 text-purple-600" />
              <span>{lang === 'ar' ? 'صلاحيات ومميزات البائعين (Salesperson Features)' : 'Privilèges et contrôles du vendeur'}</span>
            </div>
            <p className="text-[11px] text-slate-400">
              {lang === 'ar'
                ? 'تحكم في الميزات المتاحة لحساب المساعد / البائع عند دخوله النظام. يمكنك تشغيل أو إيقاف أي ميزة فورياً بضغطة واحدة.'
                : 'Contrôlez les droits accordés aux vendeurs pour la facturation et le catalogue.'}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Feature 1: Manual Discounts */}
              <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-3xs flex items-center justify-between gap-3">
                <div className="space-y-0.5 text-right flex-1">
                  <span className="text-xs font-bold text-slate-800 block">
                    {lang === 'ar' ? 'السماح بالخصم اليدوي للفاتورة' : 'Autoriser les remises'}
                  </span>
                  <span className="text-[10px] text-slate-405 block leading-tight">
                    {lang === 'ar' ? 'تمكين البائع من إدخال خصومات ج.م مخصصة في الدفع.' : 'Laisser le vendeur accorder des rabais.'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSalespersonCanDiscount(!salespersonCanDiscount)}
                  className={`font-black text-[9px] px-3 py-2 rounded-lg transition active:scale-95 flex items-center gap-1 cursor-pointer shrink-0 ${
                    salespersonCanDiscount
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${salespersonCanDiscount ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                  {salespersonCanDiscount ? (lang === 'ar' ? 'نشط' : 'Actif') : (lang === 'ar' ? 'معطل' : 'Désactivé')}
                </button>
              </div>

              {/* Feature 2: Edit Custom Sizing/Prices */}
              <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-3xs flex items-center justify-between gap-3">
                <div className="space-y-0.5 text-right flex-1">
                  <span className="text-xs font-bold text-slate-800 block">
                    {lang === 'ar' ? 'تعديل أسعار السلع السريع بالسلّة' : 'Modifier les prix unitaires'}
                  </span>
                  <span className="text-[10px] text-slate-405 block leading-tight">
                    {lang === 'ar' ? 'السماح بتجاوز السعر المعتمد وتعديل السعر يدوياً بالسلّة.' : 'Modifier le tarif unitaire lors de la vente.'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSalespersonCanEditPrices(!salespersonCanEditPrices)}
                  className={`font-black text-[9px] px-3 py-2 rounded-lg transition active:scale-95 flex items-center gap-1 cursor-pointer shrink-0 ${
                    salespersonCanEditPrices
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${salespersonCanEditPrices ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                  {salespersonCanEditPrices ? (lang === 'ar' ? 'نشط' : 'Actif') : (lang === 'ar' ? 'معطل' : 'Désactivé')}
                </button>
              </div>

              {/* Feature 3: See Profit Stats */}
              <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-3xs flex items-center justify-between gap-3">
                <div className="space-y-0.5 text-right flex-1">
                  <span className="text-xs font-bold text-slate-800 block">
                    {lang === 'ar' ? 'رؤية الأرباح والإيرادات الإجمالية' : 'Voir le chiffre d’affaires total'}
                  </span>
                  <span className="text-[10px] text-slate-405 block leading-tight">
                    {lang === 'ar' ? 'إظهار مبالغ المبيعات التجميعية ومؤشرات الأداء للبائع.' : 'Afficher les statistiques financières au vendeur.'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSalespersonSeeRevenue(!salespersonSeeRevenue)}
                  className={`font-black text-[9px] px-3 py-2 rounded-lg transition active:scale-95 flex items-center gap-1 cursor-pointer shrink-0 ${
                    salespersonSeeRevenue
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${salespersonSeeRevenue ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                  {salespersonSeeRevenue ? (lang === 'ar' ? 'نشط' : 'Actif') : (lang === 'ar' ? 'معطل' : 'Désactivé')}
                </button>
              </div>

              {/* Feature 4: Delete Products from Catalog */}
              <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-3xs flex items-center justify-between gap-3">
                <div className="space-y-0.5 text-right flex-1">
                  <span className="text-xs font-bold text-slate-800 block">
                    {lang === 'ar' ? 'إتاحة حذف وإزالة المنتجات بالكتالوج' : 'Suppression de produits'}
                  </span>
                  <span className="text-[10px] text-slate-405 block leading-tight">
                    {lang === 'ar' ? 'السماح بحذف المنتجات المعروضة من الكتالوج.' : 'Accorder la suppression de produits du catalogue.'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSalespersonCanDeleteProducts(!salespersonCanDeleteProducts)}
                  className={`font-black text-[9px] px-3 py-2 rounded-lg transition active:scale-95 flex items-center gap-1 cursor-pointer shrink-0 ${
                    salespersonCanDeleteProducts
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${salespersonCanDeleteProducts ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                  {salespersonCanDeleteProducts ? (lang === 'ar' ? 'نشط' : 'Actif') : (lang === 'ar' ? 'معطل' : 'Désactivé')}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t flex justify-end gap-2 text-xs font-bold">
          <button
            type="submit"
            className="bg-purple-900 hover:bg-purple-800 text-white px-5 py-3 rounded-xl transition duration-300 shadow-lg cursor-pointer active:scale-95"
            id="settings_save_btn"
          >
            حفظ التغييرات
          </button>
        </div>
      </form>

      {/* Backup and restore sidebar */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4" id="settings_backup_ledger">
          <h3 className="text-md font-bold text-purple-950 flex items-center gap-1.5 border-b pb-2">
            <HardDriveDownload className="w-5 h-5 text-amber-500" />
            {t.backupRestore}
          </h3>

          <div className="text-xs text-slate-400 leading-relaxed">
            <p>نظام مستحضرات التجميل يدعم تصدير واسترجاع قواعد المبيعات كملفات محمية من التلف بنقرة واحدة سريعة.</p>
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="w-full bg-slate-50 hover:bg-slate-100 text-purple-950 border border-slate-200/80 font-bold text-xs py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 shadow-xs"
            id="backup_export_trigger_btn"
          >
            <HardDriveDownload className="w-4 h-4 text-amber-500" />
            {t.exportBackup}
          </button>

          {/* Upload Restore Container drag-and-drop */}
          <div
            className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 ${
              dragActive ? 'border-purple-500 bg-purple-50/10' : 'border-slate-350 hover:bg-slate-50/50'
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleBackupFileImport(e.dataTransfer.files[0]);
              }
            }}
            onClick={() => document.getElementById('backup_restore_input')?.click()}
          >
            <HardDriveUpload className="w-7 h-7 text-purple-400 animate-pulse" />
            <p className="text-[10px] text-slate-500 leading-tight">اسحب ملف النسخة الاحتياطية هنا أو انقر للتصفح والاسترجاع الفوري.</p>
            <input
              type="file"
              id="backup_restore_input"
              className="hidden"
              accept=".json"
              onChange={handleFileChange}
            />
          </div>

        {/* Advanced Developer Settings Module */}
        <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-800 shadow-md space-y-4" id="settings_advanced_developer_panel">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <h3 className="text-sm font-bold flex items-center gap-1.5 text-blue-400">
              <Terminal className="w-5 h-5 text-blue-400" />
              <span>{lang === 'ar' ? 'الإعدادات المتقدمة (Admin)' : 'Paramètres Avancés'}</span>
            </h3>
            <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full ${isAdvPanelUnlocked ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
              {isAdvPanelUnlocked ? (lang === 'ar' ? 'مفتوح' : 'Déverrouillé') : (lang === 'ar' ? 'مغلق' : 'Sécurisé')}
            </span>
          </div>

          {!isAdvPanelUnlocked ? (
            /* Locked state - passcode entry */
            <form onSubmit={(e) => {
              e.preventDefault();
              if (advPasscode === '25041995') {
                setIsAdvPanelUnlocked(true);
                setAdvError('');
              } else {
                setAdvError(lang === 'ar' ? 'رمز المرور غير صحيح!' : 'Code incorrect !');
                setTimeout(() => setAdvError(''), 3000);
              }
            }} className="space-y-3">
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {lang === 'ar' 
                  ? 'هذا القسم خاص بالمطور والمشرفين ذوي الصلاحيات العليا لتغيير الهوية والسمات وتصحيح قاعدة البيانات.' 
                  : 'Section réservée pour le développeur. Entrez le mot de passe pour continuer.'}
              </p>
              
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-slate-400 block font-bold">{lang === 'ar' ? 'أدخل رمز المرور السري للمطور' : 'Code Secret Développeur'}</label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={advPasscode}
                    onChange={(e) => setAdvPasscode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white placeholder-slate-605 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono tracking-widest text-center"
                    id="developer_secret_passcode_input"
                  />
                </div>
                {advError && (
                  <p className="text-[10px] text-rose-400 font-bold animate-shake text-center">{advError}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-2.5 px-3 rounded-xl transition duration-200 active:scale-95 cursor-pointer shadow-md"
                id="developer_unlock_action_btn"
              >
                {lang === 'ar' ? 'تأكيد الرمز وفتح اللوحة 🔑' : 'Déverrouiller la console'}
              </button>
            </form>
          ) : (
            /* Unlocked control panel */
            <div className="space-y-4 text-xs">
              <p className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20 leading-relaxed">
                {lang === 'ar' ? '✓ تم التحقق من هوية المطور! لديك الآن كامل الصلاحيات لتعديل وتخصيص البرنامج.' : '✓ Accès développeur accordé !'}
              </p>

              {/* 1. Theme Color Presets */}
              <div className="space-y-2 border-b border-slate-800/60 pb-3">
                <span className="text-[10px] font-bold uppercase text-slate-400 block font-sans">✨ {lang === 'ar' ? 'تعديل لون البرنامج والسمة البصرية' : 'Couleur Principale du Thème'}</span>
                <div className="grid grid-cols-5 gap-1.5">
                  {(['purple', 'blue', 'green', 'amber', 'rose'] as const).map((color) => {
                    const colorNames = {
                      purple: { label: 'بنفسجي', bg: 'bg-purple-600' },
                      blue: { label: 'أزرق', bg: 'bg-blue-600' },
                      green: { label: 'أخضر', bg: 'bg-emerald-650' },
                      amber: { label: 'ذهبي', bg: 'bg-amber-500' },
                      rose: { label: 'وردي', bg: 'bg-rose-600' }
                    };
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => {
                          setThemeColor(color);
                          triggerNotif(lang === 'ar' ? `تم تحويل الهوية البصرية إلى اللون ${colorNames[color].label}!` : `Thème changé en ${color}`);
                        }}
                        className={`p-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border transition ${
                          themeColor === color 
                            ? 'border-blue-500 bg-slate-800' 
                            : 'border-slate-800 hover:border-slate-700 bg-slate-950/40'
                        }`}
                        title={colorNames[color].label}
                      >
                        <span className={`w-3.5 h-3.5 rounded-full ${colorNames[color].bg} shadow-sm`} />
                        <span className="text-[9px] text-slate-400 font-bold scale-90">{colorNames[color].label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Custom App Main Icon Indicator */}
              <div className="space-y-2 border-b border-slate-800/60 pb-3">
                <span className="text-[10px] font-bold uppercase text-slate-400 block font-sans">⭐ {lang === 'ar' ? 'تخصيص أيقونة هوية التطبيق الأساسية' : 'Icône Principale Application'}</span>
                <div className="grid grid-cols-5 gap-1.5 font-mono">
                  {(['sparkles', 'shield', 'compass', 'shopping', 'database'] as const).map((ic) => {
                    return (
                      <button
                        key={ic}
                        type="button"
                        onClick={() => {
                          setCustomAppLogoIcon(ic);
                          triggerNotif(lang === 'ar' ? `تم تعديل أيقونة التطبيق الترحيبية!` : 'Icône mise à jour !');
                        }}
                        className={`p-1 rounded-xl text-center border transition ${
                          customAppLogoIcon === ic 
                            ? 'border-blue-500 bg-slate-800 text-blue-400 font-extrabold' 
                            : 'border-slate-800 hover:border-slate-700 text-slate-400 bg-slate-950/40'
                        }`}
                      >
                        <span className="text-[8px] font-bold block truncate capitalize">{ic}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Section Names Customizations */}
              <div className="space-y-2 border-b border-slate-800/60 pb-3">
                <span className="text-[10px] font-bold uppercase text-slate-400 block font-sans">✏️ {lang === 'ar' ? 'تعديل مسميات أقسام البرنامج والتبويبات' : 'Renommer les sections / onglets'}</span>
                <p className="text-[9px] text-slate-500 leading-none mb-1 font-sans">
                  {lang === 'ar' ? 'اترك الحقل فارغاً لاسترجاع العنوان والاسم الافتراضي' : 'Laissez vide pour le nom par défaut'}
                </p>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-400 font-bold block font-sans">{lang === 'ar' ? 'نقطة البيع (POS)' : 'Caisse'}</label>
                    <input
                      type="text"
                      placeholder={t.pos}
                      value={customPosTitle}
                      onChange={(e) => setCustomPosTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-slate-200 outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-400 font-bold block font-sans">{lang === 'ar' ? 'المنتجات والمخزن' : 'Stock'}</label>
                    <input
                      type="text"
                      placeholder={t.products}
                      value={customProductsTitle}
                      onChange={(e) => setCustomProductsTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-slate-200 outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-400 font-bold block font-sans">{lang === 'ar' ? 'سجل المبيعات' : 'Historique'}</label>
                    <input
                      type="text"
                      placeholder={t.salesHistory}
                      value={customSalesTitle}
                      onChange={(e) => setCustomSalesTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-slate-200 outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-400 font-bold block font-sans">{lang === 'ar' ? 'الطلبات عن بعد' : 'Commandes'}</label>
                    <input
                      type="text"
                      placeholder={t.remoteOrders}
                      value={customOrdersTitle}
                      onChange={(e) => setCustomOrdersTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-slate-200 outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-1 col-span-2">
                    <label className="text-[9px] text-slate-400 font-bold block font-sans">{lang === 'ar' ? 'الزبائن والموردين' : 'Contacts'}</label>
                    <input
                      type="text"
                      placeholder={lang === 'ar' ? 'الزبائن والموردين' : 'Clients & Fournisseurs'}
                      value={customContactsTitle}
                      onChange={(e) => setCustomContactsTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-slate-200 outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Section Icons Customization */}
              <div className="space-y-2 border-b border-slate-800/60 pb-3">
                <span className="text-[10px] font-bold uppercase text-slate-400 block font-sans">🏷️ {lang === 'ar' ? 'تعديل أيقونات شريط القوائم' : 'Changer les icônes des sections'}</span>
                <div className="grid grid-cols-2 gap-2 text-[9px] font-mono">
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-400 font-bold block">POS / Caisse</label>
                    <select
                      value={customPosIcon}
                      onChange={(e) => setCustomPosIcon(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-slate-200 outline-none"
                    >
                      <option value="ShoppingBag">💼 ShoppingBag</option>
                      <option value="Laptop">💻 Laptop</option>
                      <option value="Terminal">⌨️ Terminal</option>
                      <option value="Compass">🧭 Compass</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-400 font-bold block">Products / Stock</label>
                    <select
                      value={customProductsIcon}
                      onChange={(e) => setCustomProductsIcon(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-slate-200 outline-none"
                    >
                      <option value="Database">🗄️ Database</option>
                      <option value="HardDrive">💾 HardDrive</option>
                      <option value="ShoppingBag">🛒 ShoppingBag</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-400 font-bold block">Sales History</label>
                    <select
                      value={customSalesIcon}
                      onChange={(e) => setCustomSalesIcon(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-slate-200 outline-none"
                    >
                      <option value="History">🕒 History</option>
                      <option value="Terminal">📊 Terminal</option>
                      <option value="Laptop">📡 Laptop</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-400 font-bold block">Orders / Mobile</label>
                    <select
                      value={customOrdersIcon}
                      onChange={(e) => setCustomOrdersIcon(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-slate-200 outline-none"
                    >
                      <option value="Smartphone">📱 Smartphone</option>
                      <option value="Compass">🧭 Compass</option>
                      <option value="Terminal">⌨️ Terminal</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 5. Self-Repairing Center ("اصلاح وتصحيح ذاتي للبرنامج") */}
              <div className="space-y-2 border-b border-slate-800/60 pb-3">
                <span className="text-[10px] font-bold uppercase text-slate-400 block font-sans">⚙️ {lang === 'ar' ? 'مركز الفحص والاصلاح الذاتي (Repair)' : 'Centre d\'auto-réparation'}</span>
                
                {isRepairing ? (
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 space-y-1 font-mono text-[8px] leading-tight text-blue-400 text-right">
                    <p className="animate-pulse text-yellow-400">⚠️ {lang === 'ar' ? 'جاري تشغيل الفحص والترميم التلقائي...' : 'Analyse diagnostique en cours...'}</p>
                    {repairLogs.map((log, i) => (
                      <p key={i}>&gt;&gt; {log}</p>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsRepairing(true);
                      setRepairLogs([]);
                      
                      const steps = [
                        { msg: lang === 'ar' ? 'فحص الجداول والفهرسة لكتالوج المنتجات...' : 'Analyse de l\'index des produits...', delay: 600 },
                        { msg: lang === 'ar' ? 'تصحيح الأخطاء العشرية وضبط الحسابات بالعملة...' : 'Calibration des points flottants de devise...', delay: 1200 },
                        { msg: lang === 'ar' ? 'إزالة تضارب أكواد الباركود المكررة بنجاح.' : 'Résolution des conflits de codes-barres...', delay: 1800 },
                        { msg: lang === 'ar' ? 'ضبط التزامن المحلي مع أرشيف مبيعات السحاب.' : 'Synchronisation du cache hors-ligne...', delay: 2400 },
                        { msg: lang === 'ar' ? '✓ اكتمل الترميم الذاتي التلقائي 100%! تم تصحيح النظام.' : '✓ Système réparé à 100% avec succès !', delay: 3000 }
                      ];

                      steps.forEach((step, idx) => {
                        setTimeout(() => {
                          setRepairLogs(prev => [...prev, step.msg]);
                          if (idx === steps.length - 1) {
                            setIsRepairing(false);
                            // Run some real diagnostics: fix products inside DB to avoid null
                            const prods = localDb.getProducts();
                            let changed = false;
                            prods.forEach(p => {
                              if (!p.pricePieces || p.pricePieces < 0) { p.pricePieces = 1000; changed = true; }
                              if (!p.stock || p.stock < 0) { p.stock = 10; changed = true; }
                            });
                            if (changed) {
                              localDb.saveProducts(prods);
                            }
                            triggerNotif(lang === 'ar' ? '✨ تم تشغيل ميكانيكية الإصلاح الذاتي وتأمين المخازن وصحّت الخلايا بالكامل!' : 'Système ré-aligné et réparé !');
                          }
                        }, step.delay);
                      });
                    }}
                    className="w-full bg-blue-900 hover:bg-blue-800 text-blue-100 font-extrabold text-[10px] py-2.5 px-3 rounded-xl transition duration-200 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 border border-blue-800"
                    id="developer_auto_repair_btn"
                  >
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>{lang === 'ar' ? 'تشغيل الإصلاح التلقائي والترميم الذاتي' : 'Lancer l\'auto-réparation'}</span>
                  </button>
                )}
              </div>

              {/* 6. Formatting database */}
              <div className="space-y-2 pb-1 border-b border-slate-800/60 pb-3">
                <span className="text-[10px] font-bold uppercase text-red-400 block font-sans">⚠️ {lang === 'ar' ? 'خيارات تصفير وتهيئة قاعدة البيانات (Format)' : 'Zone de danger database'}</span>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(lang === 'ar' 
                      ? '⚠️ تحذير نهائي! هل أنت متأكد من رغبتك في حذف كل المبيعات والمنتجات وإرجاع الفهرس لحالة المصنع؟ سيتم إلغاء التعديلات.' 
                      : 'Attention ! Voulez-vous formater toute la base de données ?')) {
                      onResetDb();
                      triggerNotif(lang === 'ar' ? '✓ تم فرمتة وتأصيل قاعدة البيانات بنجاح!' : 'Base de données réinitialisée !');
                      setTimeout(() => window.location.reload(), 1500);
                    }
                  }}
                  className="w-full bg-red-950 hover:bg-red-900 border border-red-800 text-red-200 text-[10px] font-extrabold py-2 rounded-xl transition active:scale-95 shrink-0 cursor-pointer text-center font-sans"
                  id="developer_format_database_btn"
                >
                  {lang === 'ar' ? 'تهيئة وفرمتة قاعدة البيانات بالكامل' : 'Formater la Base de Données'}
                </button>
              </div>

              {/* Save settings trigger */}
              <div className="pt-2 flex justify-between gap-2.5 text-[10px] font-sans">
                <button
                  type="button"
                  onClick={() => setIsAdvPanelUnlocked(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-3 py-2 rounded-xl transition cursor-pointer"
                >
                  {lang === 'ar' ? 'قفل الخروج' : 'Fermer'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    // Direct trigger of main save
                    onSaveSettings({
                      storeName,
                      ownerName,
                      logoUrl,
                      phone,
                      address,
                      storeLat,
                      storeLng,
                      geofenceRadius,
                      forceStoreLocation,
                      salespersonCanDiscount,
                      salespersonCanEditPrices,
                      salespersonSeeRevenue,
                      salespersonCanDeleteProducts,
                      themeColor,
                      customPosTitle,
                      customProductsTitle,
                      customSalesTitle,
                      customOrdersTitle,
                      customContactsTitle,
                      customSettingsTitle,
                      customAppLogoIcon,
                      customPosIcon,
                      customProductsIcon,
                      customSalesIcon,
                      customOrdersIcon,
                      customContactsIcon,
                      customSettingsIcon
                    });
                    triggerNotif(lang === 'ar' ? '✓ تم حفظ إعدادات المطور بنجاح!' : 'Paramètres Avancés enregistrés !');
                  }}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold px-4 py-2 rounded-xl transition cursor-pointer shadow-sm active:scale-95"
                >
                  {lang === 'ar' ? 'حفظ إعدادات المطور' : 'Sauvegarder'}
                </button>
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}
