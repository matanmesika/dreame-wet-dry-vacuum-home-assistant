/* Work-in-progress presentation only. No cloud requests or raw property writes. */
const DREAME_DOMAIN = "dreame_wet_dry_vacuum";
// The devices come from what Home Assistant already gave the page; only the entity entries the card can use are read
// (the Dreame integration's, the chosen device's and the entities set in the card), not the whole registry of every
// entity in the house (over a megabyte on a big system).
// Older Home Assistant, or before the page has the lists: the full lists, as before.
const quickRegistry = async (hass, domain, config = {}) => {
  const devices = Object.values(hass.devices || {});
  const chosen = new Set([config.entity, ...Object.values(config.entities || {})].filter(Boolean));
  const ids = Object.values(hass.entities || {}).filter((e) => e.platform === domain || chosen.has(e.entity_id) ||
    (config.device_id && e.device_id === config.device_id)).map((e) => e.entity_id);
  if (devices.length && ids.length) {
    try {
      const got = await hass.callWS({ type: "config/entity_registry/get_entries", entity_ids: ids });
      return [devices, Object.values(got || {}).filter(Boolean)];
    } catch (_) { /* the full lists below */ }
  }
  return Promise.all([hass.callWS({ type: "config/device_registry/list" }), hass.callWS({ type: "config/entity_registry/list" })]);
};
// Dreame logos ship inside the card (no image is loaded from the internet or the user's files).
// Square logo tile for the header (default; logo: none shows the brand name as text instead, logo: <url> overrides).
const DREAME_BADGE_LOGO = "data:image/webp;base64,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";
const registryCache = new WeakMap();
const BAD_STATES = new Set(["unknown", "unavailable"]);
const MAINTENANCE_THRESHOLD = 10;
const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));

// Semantic role -> existing registry unique-ID suffix. Entity names may change.
const ROLES = {
  vacuum: ["vacuum", "vacuum"], warnings: ["sensor", "h15_property_4_1"], errors: ["sensor", "h15_property_4_2"],
  clean_empty: ["binary_sensor", "h15_warn_0_1"], clean_empty_error: ["binary_sensor", "h15_error_23_1"],
  dirty_missing: ["binary_sensor", "h15_error_11_1"], dirty_full: ["binary_sensor", "h15_error_12_1"],
  dirty_tank_status: ["sensor", "h15_property_4_6"],
  dirty_cleaning: ["binary_sensor", "h15_warn_8_1"], dirty_blocked: ["binary_sensor", "h15_error_28_1"],
  battery: ["sensor", "h15_property_3_1"], work: ["sensor", "h15_property_1_28"],
  online: ["binary_sensor", "online"], charging: ["binary_sensor", "charging"],
  clean_progress: ["sensor", "h15_property_1_29"], dry_progress: ["sensor", "h15_property_1_30"],
  clean_count: ["sensor", "h15_property_1_54"], runtime: ["sensor", "h15_property_1_53"],
  filter: ["sensor", "consumable_filter"], brush: ["sensor", "consumable_front_brush"],
  filter_worn: ["binary_sensor", "h15_warn_6_1"], brush_worn: ["binary_sensor", "h15_warn_4_1"],
  mode: ["select", "h15_setting_16_7"], suction: ["select", "h15_setting_16_1"],
  water: ["select", "h15_setting_16_2"], hot_water: ["select", "h15_setting_16_8"],
  wash_mode: ["select", "h15_setting_1_8"], dry_mode: ["select", "h15_setting_1_10"],
  traction: ["select", "h15_setting_23_1"], detergent: ["select", "h15_setting_1_67"],
  moisture: ["select", "h15_setting_26_3"], arm: ["select", "h15_setting_24_1"],
  arm_smart: ["switch", "h15_setting_24_1_bit_0"], arm_hot: ["switch", "h15_setting_24_1_bit_3"],
  arm_suction: ["switch", "h15_setting_24_1_bit_2"], arm_custom: ["switch", "h15_setting_24_1_bit_4"],
  language: ["select", "h15_setting_1_17"], temperature: ["select", "h15_setting_25_1"],
  return_wash: ["select", "h15_setting_1_81"], return_dry: ["select", "h15_setting_1_82"],
  scheduled_wash: ["select", "h15_setting_1_75"], scheduled_dry: ["select", "h15_setting_1_83"],
  repeat: ["select", "h15_setting_1_77"], schedule_time: ["number", "h15_setting_1_76"],
  volume: ["number", "h15_setting_1_14"], custom: ["switch", "h15_setting_16_6"],
  auto_wash: ["switch", "h15_setting_1_7"], auto_dry: ["switch", "h15_setting_1_9"],
  smart_dry: ["switch", "h15_setting_26_1"], protection: ["switch", "h15_setting_26_2"],
  timed_dry: ["switch", "h15_setting_1_11"],
  start_clean: ["button", "h15_command_start_self_clean"], resume_clean: ["button", "h15_command_resume_self_clean"],
  stop_clean: ["button", "h15_command_stop_self_clean"], start_dry: ["button", "h15_command_start_self_dry"],
  stop_dry: ["button", "h15_command_stop_self_dry"], reset_filter: ["button", "h15_command_reset_filter"],
  reset_brush: ["button", "h15_command_reset_front_brush"],
  clean_today: ["sensor", "h15_clean_time_today"], clean_week: ["sensor", "h15_clean_time_week"],
  clean_sessions: ["sensor", "h15_clean_sessions_week"], last_clean: ["sensor", "h15_last_session"],
  firmware: ["update", "h15_firmware"],
};
const TEXT = {
  he: {
    editor_logo: "לוגו (אופציונלי, כתובת מקומית)",
    operation: "תפעול", status: "מצב המכשיר", maintenance: "תחזוקה", battery: "סוללה", work: "פעולה נוכחית",
    online: "חיבור לרשת", charging: "טעינה", connected: "מחובר", disconnected: "מנותק", yes: "כן", no: "לא",
    unknown: "לא ידוע", unavailable: "לא זמין", mode: "מצב ניקוי", suction: "עוצמת שאיבה", water: "כמות מים",
    hot_water: "חימום מים", wash_mode: "מצב ניקוי עצמי", dry_mode: "מצב ייבוש", volume: "עוצמת קול",
    silent: "שקט", low: "נמוך", high: "גבוה", custom: "ניקוי מותאם אישית", auto_wash: "ניקוי וייבוש בחזרה למעמד",
    auto_dry: "ייבוש מברשת אוטומטי", smart_dry: "ייבוש חכם", protection: "הגנה מפני לחות", timed_dry: "ייבוש מתוזמן",
    traction: "הנעה", detergent: "יחס חומר ניקוי", moisture: "רגישות לחות", arm: "מצבי הזרוע", language: "שפת קול",
    temperature: "טמפרטורת ברירת מחדל", return_wash: "ניקוי בחזרה למעמד", return_dry: "ייבוש בחזרה למעמד",
    scheduled_wash: "ניקוי מתוזמן", scheduled_dry: "ייבוש מתוזמן", repeat: "חזרה על תזמון", schedule_time: "שעת תזמון",
    start_clean: "ניקוי עצמי", resume_clean: "המשך ניקוי", stop_clean: "עצירת ניקוי", start_dry: "הפעלת ייבוש", stop_dry: "עצירת ייבוש",
    arm_smart: "זרוע — מצב חכם", arm_hot: "זרוע — מים חמים", arm_suction: "זרוע — שאיבה", arm_custom: "זרוע — מותאם אישית",
    device_type: "סוג מכשיר", device: "מכשיר", profile_note: "שינוי סוג המכשיר מאפס את בחירת הישויות הידנית. עם האינטגרציה Dreame Wet & Dry Vacuum הכול נמצא לבד; במכשיר של אינטגרציה אחרת בוחרים למטה ישות לכל חיווי.",
    filter: "פילטר", brush: "מברשת גליל", reset_filter: "איפוס פילטר", reset_brush: "איפוס מברשת",
    clean_progress: "התקדמות ניקוי עצמי", dry_progress: "התקדמות ייבוש", clean_count: "מספר ניקיונות", runtime: "זמן עבודה מצטבר",
    advanced: "הגדרות נוספות ותזמון", alerts: "התראות פעילות", no_alerts: "אין התראות פעילות מדווחות",
    alert_unknown: "חלק מחיוויי ההתראות אינם זמינים; אין להסיק שהמכשיר ללא תקלות.",
    remaining: "נותרו", reset_confirm: "לאפס את מונה התחזוקה במכשיר? יש לאשר רק אחרי החלפה או תחזוקה לפי הוראות היצרן.",
    cancel: "ביטול", confirm: "אישור איפוס", waiting: "הפקודה נשלחה; ממתינים לדיווח המכשיר.",
    tab_home: "בית", tab_cleaning: "ניקוי", tab_device: "מכשיר", tab_record: "היסטוריה", tab_accessories: "אביזרים",
    sec_mode: "מצב ניקוי", dirt_level: "רמת לכלוך היום", dirt_light: "קל", dirt_moderate: "בינוני", dirt_heavy: "כבד",
    cleaning_record: "היסטוריית ניקוי", clean_today: "זמן ניקוי היום", clean_week: "זמן ניקוי (7 ימים)", clean_sessions: "ניקויים (7 ימים)", last_clean: "ניקוי אחרון", firmware: "קושחה", update_available: "עדכון זמין", empty: "אין נתונים זמינים להצגה בקבוצה זו.",
    setup: "לא נמצא מכשיר יחיד התואם לסוג שנבחר. יש להגדיר device_id או entity בכרטיס.",
    registry_error: "אין גישה לרשימת הישויות. אפשר להגדיר entities ידנית או לנסות שוב.", retry: "נסה שוב",
    offline: "המכשיר אינו מדווח כמחובר; פקדי התפעול מושבתים.", loading: "טוען את המכשיר…", error: "הפעולה נכשלה",
    schedule_note: "לפי אזור הזמן של המכשיר. לתזמון חדש: קבע שעה ואז חזרה.",
    cleaning_settings: "הגדרות ניקוי", wash_settings: "ניקוי וייבוש", device_settings: "הגדרות המכשיר",
    back: "חזרה", save: "אישור בחירה",
    tanks: "מיכלי מים", parts: "חלקים מתכלים", clean_tank: "מיכל מים נקיים", dirty_tank: "מיכל מים מלוכלכים",
    clean_empty: "התראת מים נקיים חסרים", clean_empty_error: "התראת מים נקיים חסרים",
    dirty_missing: "מיכל חסר", dirty_full: "מיכל מלא — יש לרוקן", dirty_cleaning: "נדרש ניקוי", dirty_blocked: "סתימה במיכל",
    tank_no_alert: "אין התראה מדווחת", tank_normal: "תקין", tank_note: "לא מדווח אחוז או מפלס רציף; המצב מבוסס על חיוויי המכשיר שאומתו.",
    tank_partial: "חלק מחיוויי המיכל אינם זמינים.", fault_reported: "המכשיר מדווח על תקלה", warning_reported: "המכשיר מדווח על אזהרה",
    show_maintenance: "פתיחת תחזוקה", native: "חלון המכשיר המובנה",
    warnings: "אזהרות", errors: "שגיאות", vacuum: "ישות השואב הראשית", editor_title: "כותרת", editor_language: "שפת הכרטיס", editor_height: "גובה קבוע לכרטיס (פיקסלים, ריק = אוטומטי)",
    automatic: "אוטומטי", editor_entities: "בחירת ישויות ידנית",
    editor_note: "השאר אוטומטי לזיהוי מהמכשיר, או בחר לכל חיווי ישות מתאימה. ההגדרה משנה רק את הכרטיס.",
    filter_worn: "התראת שחיקת פילטר", brush_worn: "התראת שחיקת מברשת",
    maintenance_required: "נדרשת תחזוקה — ניקוי או החלפה", maintenance_counter_ok: "היתרה מעל סף התחזוקה",
    maintenance_percent_unknown: "אין אחוז יתרה מאומת", maintenance_hours_unknown: "האחוז לא זמין; מוצגת יתרת הזמן שהמכשיר מדווח", maintenance_due: "נדרשת תחזוקה",
  },
  en: {
    editor_logo: "Logo (optional, local URL)",
    operation: "Operation", status: "Device status", maintenance: "Maintenance", battery: "Battery", work: "Current activity",
    online: "Connectivity", charging: "Charging", connected: "Connected", disconnected: "Disconnected", yes: "Yes", no: "No",
    unknown: "Unknown", unavailable: "Unavailable", mode: "Cleaning mode", suction: "Suction", water: "Water level",
    hot_water: "Hot water", wash_mode: "Self-cleaning mode", dry_mode: "Drying mode", volume: "Voice volume",
    silent: "Silent", low: "Low", high: "High", custom: "Personalized cleaning", auto_wash: "Wash & dry on return",
    auto_dry: "Auto roller drying", smart_dry: "Smart drying", protection: "Moisture protection", timed_dry: "Timed drying",
    traction: "Traction", detergent: "Cleaning solution ratio", moisture: "Moisture sensitivity", arm: "Lifting arm modes", language: "Voice language",
    temperature: "Default temperature", return_wash: "Return wash mode", return_dry: "Return dry mode",
    scheduled_wash: "Scheduled wash mode", scheduled_dry: "Scheduled dry mode", repeat: "Schedule repeat", schedule_time: "Scheduled time",
    start_clean: "Self-clean", resume_clean: "Resume cleaning", stop_clean: "Stop cleaning", start_dry: "Start drying", stop_dry: "Stop drying",
    arm_smart: "Lifting arm — Smart", arm_hot: "Lifting arm — Hot Water", arm_suction: "Lifting arm — Suction", arm_custom: "Lifting arm — Custom",
    device_type: "Device type", device: "Device", profile_note: "Changing device type resets manual entity selections. With the Dreame Wet & Dry Vacuum integration everything is found by itself; for a device of another integration, choose an entity for each indicator below.",
    filter: "Filter", brush: "Roller brush", reset_filter: "Reset filter", reset_brush: "Reset brush",
    clean_progress: "Self-cleaning progress", dry_progress: "Drying progress", clean_count: "Clean count", runtime: "Total working time",
    advanced: "More settings & scheduling", alerts: "Active alerts", no_alerts: "No reported active alerts",
    alert_unknown: "Some alert states are unavailable; this does not prove the device is fault-free.",
    remaining: "remaining", reset_confirm: "Reset this maintenance counter on the device? Confirm only after replacement or manufacturer-recommended maintenance.",
    cancel: "Cancel", confirm: "Confirm reset", waiting: "Command sent; waiting for device telemetry.",
    tab_home: "Home", tab_cleaning: "Cleaning", tab_device: "Device", tab_record: "Record", tab_accessories: "Accessories",
    sec_mode: "Cleaning mode", dirt_level: "Dirt level today", dirt_light: "Light", dirt_moderate: "Moderate", dirt_heavy: "Heavy",
    cleaning_record: "Cleaning record", clean_today: "Cleaning time today", clean_week: "Cleaning time (7 days)", clean_sessions: "Sessions (7 days)", last_clean: "Last cleaning", firmware: "Firmware", update_available: "update available", empty: "No data available for this section.",
    setup: "No single H15 found. Set device_id or entity in this card.",
    registry_error: "Cannot access the entity registry. Configure entities manually or retry.", retry: "Retry",
    offline: "Device is not reporting online; operation controls are disabled.", loading: "Loading device…", error: "Action failed",
    schedule_note: "Uses the device timezone. For a new schedule: set time, then repeat.",
    cleaning_settings: "Cleaning settings", wash_settings: "Wash & dry", device_settings: "Device settings",
    back: "Back", save: "Confirm selection",
    tanks: "Water tanks", parts: "Parts", clean_tank: "Clean water tank", dirty_tank: "Used water tank",
    clean_empty: "Clean water shortage alert", clean_empty_error: "Clean water shortage alert",
    dirty_missing: "Tank missing", dirty_full: "Tank full — empty it", dirty_cleaning: "Cleaning required", dirty_blocked: "Tank blockage",
    tank_no_alert: "No reported alert", tank_normal: "Normal", tank_note: "No percentage or continuous water level is reported; status uses verified device indicators.",
    tank_partial: "Some tank indicators are unavailable.", fault_reported: "Device reports a fault", warning_reported: "Device reports a warning",
    show_maintenance: "Open maintenance", native: "Native device dialog",
    warnings: "Warnings", errors: "Errors", vacuum: "Primary vacuum entity", editor_title: "Title", editor_language: "Card language", editor_height: "Fixed card height (px, empty = automatic)",
    automatic: "Automatic", editor_entities: "Manual entity selection",
    editor_note: "Leave Automatic to discover from the device, or choose an entity for each indicator. This only changes the card.",
    filter_worn: "Filter wear alert", brush_worn: "Brush wear alert",
    maintenance_required: "Maintenance required — clean or replace", maintenance_counter_ok: "Remaining life above maintenance threshold",
    maintenance_percent_unknown: "No verified remaining percentage", maintenance_hours_unknown: "Percentage unavailable; showing time reported by the device", maintenance_due: "Maintenance required",
  },
};

// Names below are copied from the Dreamehome w2449e plugin string tables (en/he)
// so the card reads exactly like the app.
Object.assign(TEXT.en, {
  tab_mop: "Mopping Mode", tab_washdry: "Wash & Dry", tab_devset: "Device Settings",
  custom: "Custom Mode", customize: "Customize Settings", mode: "Customize Settings", suction: "Suction Setting", water: "Water Level",
  hot_water: "Hot Water Temperature", temperature: "Set Hot Water Mode",
  auto_dry: "Auto Roller Brush Drying", smart_dry: "Smart Drying", wash_dry_mode: "Set Wash & Dry Mode",
  wash_mode: "Self-Cleaning Settings", dry_mode: "Drying Settings", auto_wash: "Return to Automatic Wash & Dry",
  protection: "Smart Moisture Protection", advanced: "Advanced Settings", repeat: "Scheduled roller brush Wash & Dry",
  schedule_time: "Start Time", moisture: "Roller Brush Moisture Detection",
  voice_settings: "Voice Assistant and Volume Settings", language: "Voice Assistant", volume: "Adjust volume",
  traction: "GlideWheel Traction Settings", arm: "Lifting Robotic Arm Settings", detergent: "Cleaning Solution Ratio Settings",
  firmware: "Firmware Upgrade", cleaning_record: "Cleaning Record",
  start_clean: "Self-Cleaning", stop_clean: "End Self-Cleaning", resume_clean: "Continue Self-Cleaning",
  start_dry: "Drying", stop_dry: "End Drying",
  arm_smart: "Smart Mode", arm_hot: "Hot Water Mode", arm_suction: "Suction Mode", arm_custom: "Custom Mode",
});
Object.assign(TEXT.he, {
  tab_mop: "מצב ניגוב", tab_washdry: "שטיפה וייבוש", tab_devset: "הגדרות המכשיר",
  custom: "מצב התאמה אישית", customize: "הגדרות מותאמות אישית", mode: "הגדרות מותאמות אישית", suction: "עוצמת שאיבה", water: "רמת המים",
  hot_water: "טמפרטורת המים החמים", temperature: "הגדרת מצב מים חמים",
  auto_dry: "ייבוש עצמי אוטומטי של המברשת", smart_dry: "ייבוש חכם", wash_dry_mode: "מצב שטיפה עצמית וייבוש",
  wash_mode: "הגדרות לניקוי עצמי", dry_mode: "הגדרות ייבוש", auto_wash: "החזרה לשטיפה ולייבוש אוטומטיים",
  protection: "הגנת לחות חכמה", advanced: "הגדרות מתקדמות", repeat: "מברשת רולר יבשה לשטיפה מתוזמנת",
  schedule_time: "זמן התחלה", moisture: "זיהוי לחות במברשת הגלגלית",
  voice_settings: "הנחיה קולית ועוצמת קול", language: "הנחיה קולית", volume: "התאמת עוצמת הקול",
  traction: "התאמת כוח הנעה עצמית", arm: "מתג זרוע רובוטית להרמה", detergent: "הגדרות יחס תמיסת הניקוי",
  firmware: "שדרוג הקושחה", cleaning_record: "היסטוריית הניקיון",
  start_clean: "ניקוי עצמי", stop_clean: "ניקוי עצמי הסתיים", resume_clean: "מתליל מחדש ניקוי עצמי",
  start_dry: "ייבוש", stop_dry: "הייבוש הסתיים",
  arm_smart: "מצב חכם", arm_hot: "מצב מים חמים", arm_suction: "מצב יניקה", arm_custom: "מצב התאמה אישית",
});
const OPTION_HE = {
  mode: { "Quiet Mode": "מצב שקט", "Turbo Mode": "מצב טורבו", "Personalized Mode": "מצב מותאם אישית" },
  suction: { Gentle: "חלשה", Standard: "רגיל", Strong: "גבוהה" },
  water: { Standard: "רגיל", High: "רטובה", "Slightly dry": "יבשה מעט" },
  hot_water: { Off: "כבוי", Mild: "עדין", Standard: "רגיל", Thermal: "תרמי" },
  temperature: { Mild: "עדין", Standard: "רגיל", Thermal: "תרמי" },
  wash_mode: { "Auto-Adjust": "התאמה אוטומטית", Standard: "רגיל", "Deep-Clean": "ניקוי עמוק" },
  dry_mode: { "Super-Speed": "מהירות סופר-גבוהה", "High-Speed": "מהירות גבוהה" },
  traction: { Gentle: "עדין", Balanced: "מתון", Turbo: "טורבו" },
  moisture: { "Low Sensitivity": "רגישות נמוכה", "Medium Sensitivity": "רגישות בינונית", "High Sensitivity": "רגישות גבוהה" },
  repeat: { None: "ללא", Once: "פעם אחת", "Whole Week": "שבוע שלם", Weekday: "ימי עבודה", Weekends: "ימי מנוחה" },
  detergent: { "Smart Mode": "פרופורציות חכמות", "Powerful stain removal": "מסיר כתמים עוצמתי" },
  language: { English: "אנגלית", German: "גרמנית", French: "צרפתית", Italian: "איטלקית", Spanish: "ספרדית", Dutch: "הולנדית", Portuguese: "פורטוגזית" },
};

const H14_ROLES = {
  battery: ["sensor", "battery"], work: ["sensor", "status"],
  online: ["binary_sensor", "online"], charging: ["binary_sensor", "charging"],
  clean_progress: ["sensor", "level_washing"], dry_progress: ["sensor", "level_drying"],
  clean_count: ["sensor", "total_clean_count"], runtime: ["sensor", "total_time"],
  filter: ["sensor", "consumable_filter"], brush: ["sensor", "consumable_front_brush"],
  errors: ["sensor", "error"], warnings: ["sensor", "warn"],
  clean_empty: ["binary_sensor", "clean_water_empty"],
  dirty_full: ["binary_sensor", "dirty_tank_full"], dirty_missing: ["binary_sensor", "dirty_tank_missing"],
  dirty_cleaning: ["binary_sensor", "dirty_tank_not_clean"],
  suction: ["number", "clean_power"], water: ["number", "clean_water"], volume: ["number", "volume"],
  traction: ["select", "power_wheel"], custom: ["switch", "custom_switch"],
  auto_wash: ["switch", "auto_backwash"], auto_dry: ["switch", "auto_dry_switch"],
  timed_dry: ["switch", "time_dry_after_clean"],
  start_clean: ["button", "start_self_clean"], start_dry: ["button", "start_self_dry"],
};
// The integration keys these H14 sensors by their Dreame property
// ("<cloud id>_3.1"), not by name ("<cloud id>_battery"). Try both.
const H14_UNIQUE_ID_ALIASES = {
  battery: ["3.1"], work: ["2.1"], clean_progress: ["1.29"], dry_progress: ["1.30"],
  clean_count: ["1.54"], runtime: ["1.53"], errors: ["4.2"], warnings: ["4.1"],
};
function deviceProfile(device, entries = []) {
  if (!device) return undefined;
  const model = String(device.model || "").toLowerCase();
  if (model.includes("w2449e") || model === "h15 pro heat") return "H15";
  if (model.includes("w2306") || /^h14(?: pro)?$/.test(model)) return "H14";
  const ids = entries.filter((e) => e.device_id === device.id && e.platform === DREAME_DOMAIN).map((e) => e.unique_id || "");
  if (ids.some((id) => /_h15_(property|setting|command)_/.test(id))) return "H15";
  if (ids.some((id) => /_(battery|status|clean_power)$/.test(id))) return "H14";
  return undefined;
}
function profileRoles(profile) { return profile === "H14" ? H14_ROLES : ROLES; }

function validateConfig(config) {
  if (!config || typeof config !== "object") throw new Error("Invalid card configuration");
  if (config.model && !["H15", "H14", "auto"].includes(config.model)) throw new Error("model must be H15, H14 or auto");
  const roles = profileRoles(config.model);
  const entities = config.entities || {};
  for (const [role, id] of Object.entries(entities)) {
    if (!roles[role] || typeof id !== "string" || !id.startsWith(`${roles[role][0]}.`) && !(config.model === "auto" && H14_ROLES[role] && id.startsWith(`${H14_ROLES[role][0]}.`))) {
      throw new Error(`Invalid entity for role: ${role}`);
    }
  }
  if (config.image && config.image !== "none" && (typeof config.image !== "string" || !/^\/(?:local|api|hacsfiles)\/[^?#\s]+(?:\?[^#]*)?$/.test(config.image))) {
    throw new Error("image must be a local /local/, /api/ or /hacsfiles/ URL");
  }
  if (config.logo && config.logo !== "none" && (typeof config.logo !== "string" || !/^\/(?:local|api|hacsfiles)\/[^?#\s]+(?:\?[^#]*)?$/.test(config.logo))) {
    throw new Error("logo must be a local /local/, /api/ or /hacsfiles/ URL");
  }
  if (config.height !== undefined && !(Number(config.height) >= 0)) throw new Error("height must be a number of pixels");
  if (config.language && !["he", "en"].includes(config.language)) throw new Error("language must be he or en");
  return { ...config, entities: { ...entities } };
}

/** A device of the Dreame Wet & Dry Vacuum integration (found and mapped automatically). */
function isDreameDevice(device, entries) {
  return !!device && entries.some((e) => e.device_id === device.id && e.platform === DREAME_DOMAIN);
}

function resolveDevice(config, devices, entries) {
  const requested = config.model || "H15";
  const matches = (device) => device && (requested === "auto" ? !!deviceProfile(device, entries) : deviceProfile(device, entries) === requested) &&
    isDreameDevice(device, entries);
  // A device of another integration is used only when the card names it (device or main entity); its entities are
  // then set in the card. With the Dreame integration everything is found automatically.
  const other = (device) => !!device && !isDreameDevice(device, entries) && requested !== "auto";
  if (config.device_id) return devices.find((d) => d.id === config.device_id && (matches(d) || other(d)));
  if (config.entity) {
    const entry = entries.find((e) => e.entity_id === config.entity);
    return devices.find((d) => d.id === entry?.device_id && (matches(d) || other(d)));
  }
  const candidates = devices.filter(matches);
  return candidates.length === 1 ? candidates[0] : undefined;
}

function resolveRoles(device, entries, overrides = {}, profile = deviceProfile(device, entries)) {
  const result = {};
  const cloudID = device?.identifiers?.find(([domain]) => domain === DREAME_DOMAIN)?.[1];
  if (cloudID) {
    const roles = profileRoles(profile);
    for (const [role, [domain, suffix]] of Object.entries(roles)) {
      const suffixes = ["filter", "brush"].includes(role) ? [`${suffix}_percent`, suffix] : [suffix];
      if (roles === H14_ROLES) suffixes.push(...(H14_UNIQUE_ID_ALIASES[role] || []));
      const entry = suffixes.map((candidate) => entries.find((e) => e.device_id === device.id && e.platform === DREAME_DOMAIN &&
        e.unique_id === `${cloudID}_${candidate}` && e.entity_id.startsWith(`${domain}.`) && !e.disabled_by && !e.hidden_by)).find(Boolean);
      if (entry) result[role] = entry.entity_id;
    }
  }
  // Display-only sensors can use helpers; write controls must belong
  // to the currently selected device (its Dreame entities, for a Dreame device), never another network appliance.
  const safeOverrides = {};
  const dreame = isDreameDevice(device, entries);
  for (const [role, entityId] of Object.entries(overrides)) {
    const domain = profileRoles(profile)[role]?.[0];
    if (["button", "select", "switch", "number"].includes(domain)) {
      if (!device || !entries.some((entry) => entry.device_id === device.id && (!dreame || entry.platform === DREAME_DOMAIN) &&
        entry.entity_id === entityId && !entry.disabled_by && !entry.hidden_by)) continue;
    }
    safeOverrides[role] = entityId;
  }
  return { ...result, ...safeOverrides };
}

function isUsable(state, domain) {
  // Unpressed HA buttons legitimately have state 'unknown'.
  return !!state && state.state !== "unavailable" && (domain === "button" || state.state !== "unknown");
}

function serviceFor(role, state, value, roles = ROLES) {
  const domain = roles[role]?.[0];
  if (!domain || !isUsable(state, domain)) throw new Error("Entity unavailable");
  if (domain === "button") return [domain, "press", {}];
  if (domain === "select") {
    if (!state.attributes.options?.includes(value)) throw new Error("Unsupported option");
    return [domain, "select_option", { option: value }];
  }
  if (domain === "switch") {
    if (!["on", "off"].includes(state.state) || typeof value !== "boolean") throw new Error("Unknown switch state");
    return [domain, value ? "turn_on" : "turn_off", {}];
  }
  if (domain === "number") {
    const number = Number(value);
    const { min, max, step } = state.attributes;
    if (!Number.isFinite(number) || !Number.isFinite(min) || !Number.isFinite(max) || !(step > 0) ||
      number < min || number > max || Math.abs((number - min) / step - Math.round((number - min) / step)) > 1e-6 ||
      (role === "volume" && roles === ROLES && ![0, 30, 60].includes(number))) throw new Error("Unsupported number value");
    return [domain, "set_value", { value: number }];
  }
  throw new Error("Read-only entity");
}

// H15 Pro Heat photo shipped next to the card (HACS installs both into www/community/dreame-device-card/).
const DEFAULT_H15_IMAGE = "data:image/png;base64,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";
const DEVICE_ART = `<svg viewBox="0 0 200 300" aria-hidden="true">
  <defs><linearGradient id="body"><stop stop-color="#24272c"/><stop offset=".5" stop-color="#525960"/><stop offset="1" stop-color="#202329"/></linearGradient></defs>
  <ellipse cx="100" cy="276" rx="74" ry="12" fill="currentColor" opacity=".08"/>
  <path d="M94 125V27c0-20 24-20 24-4v37" fill="none" stroke="#7b8389" stroke-width="11" stroke-linecap="round"/>
  <path d="M74 112q26-14 52 0v126H74Z" fill="url(#body)" stroke="#7b8389"/>
  <rect x="79" y="139" width="42" height="75" rx="13" fill="#191c22" opacity=".65"/>
  <ellipse cx="100" cy="112" rx="26" ry="9" fill="#434a50"/>
  <ellipse cx="100" cy="111" rx="12" ry="4" fill="none" stroke="var(--primary-color)" stroke-width="2"/>
  <path d="M79 221h42v25H79" fill="#383e44"/><rect x="43" y="240" width="114" height="32" rx="13" fill="url(#body)" stroke="#7b8389"/>
  <rect x="50" y="255" width="100" height="7" rx="3" fill="var(--primary-color)" opacity=".8"/>
</svg>`;

// Update the card in place instead of rebuilding it. Themes style cards through card-mod,
// which attaches to the card's ha-card once and keeps its styles in the shadow root, so the
// ha-card must stay. Everything else is updated node by node as well: an element whose tag is
// unchanged is kept and only its changed attributes and text are written, so a state change
// (or opening a pop-up) no longer replaces every button, icon and the <style>. Replacing them
// made the buttons flash white (drawn unstyled for a moment) on top of the theme's glass.
// Form fields are replaced only when their markup changes, so their typed value follows the
// markup exactly as before.
function paintShadow(root, html) {
  if (!root.children || ![...root.children].some((n) => n.localName === "ha-card")) {
    root.innerHTML = html;
    return;
  }
  const tpl = document.createElement("template");
  tpl.innerHTML = html;
  const ours = (parent) => [...parent.childNodes].filter((n) => n.localName !== "card-mod");
  const isField = (n) => n.localName === "input" || n.localName === "select" || n.localName === "textarea";
  const sync = (have, want) => {
    if (have.nodeType !== want.nodeType || have.localName !== want.localName) { have.replaceWith(want); return; }
    if (have.nodeType !== 1) { if (have.nodeValue !== want.nodeValue) have.nodeValue = want.nodeValue; return; }
    if (isField(have)) { if (have.outerHTML !== want.outerHTML) have.replaceWith(want); return; }
    for (const a of [...have.attributes]) if (!want.hasAttribute(a.name)) have.removeAttribute(a.name);
    for (const a of [...want.attributes]) if (have.getAttribute(a.name) !== a.value) have.setAttribute(a.name, a.value);
    children(have, want);
  };
  const children = (have, want) => {
    const next = ours(want);
    const current = ours(have);
    next.forEach((w, i) => { if (current[i]) sync(current[i], w); else have.append(w); });
    for (const extra of current.slice(next.length)) extra.remove();
  };
  children(root, tpl.content);
}

class DreameDeviceCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._tab = "mop";
    this._roles = {};
    this._entries = [];
    this._alerts = [];
    this._pending = false;
    this._message = "";
    this._generation = 0;
    this._discoverySerial = 0;
    this._scrollPositions = new Map();
    this._scrolling = false;
    this.shadowRoot.addEventListener("error", (event) => {
      if (event.target?.classList?.contains("dreame-wordmark")) {
        // Kept in the markup (not only on the element), so later in-place updates keep the fallback.
        this._logoFailed = true;
        event.target.parentElement?.classList.add("logo-failed");
      }
      // Bundled photo missing (e.g. a manual install without it): fall back to the drawing.
      if (event.target?.classList?.contains("device-photo") && !this._config?.image) { this._photoFailed = true; this._render(); }
    }, true);
    this.shadowRoot.addEventListener("click", (event) => this._click(event));
    this.shadowRoot.addEventListener("keydown", (event) => { const el = event.target; if ((event.key === "Enter" || event.key === " ") && el?.dataset?.more && el.localName !== "button") { event.preventDefault(); el.click(); } });
    this.shadowRoot.addEventListener("change", (event) => this._change(event));
    this.shadowRoot.addEventListener("focusout", () => queueMicrotask(() => this._render()));
    this.shadowRoot.addEventListener("scroll", (event) => this._onScroll(event), { capture: true, passive: true });
  }
  disconnectedCallback() {
    for (const unsubscribe of this._registryUnsubscribers || []) unsubscribe();
    this._registryUnsubscribers = []; this._registryConnection = undefined; clearTimeout(this._scrollIdle); this._scrolling = false; }
  _viewKey() { return `${this._tab}/${this._settings || ""}/${this._choice || ""}`; }
  _onScroll(event) {
    if (event.target.id !== "device-panel") return;
    this._scrolling = true;
    this._scrollPositions.set(this._renderedView || this._viewKey(), event.target.scrollTop);
    clearTimeout(this._scrollIdle);
    this._scrollIdle = setTimeout(() => {
      this._scrolling = false;
      if (this._renderDeferred) { this._renderDeferred = false; this._render(); }
    }, 180);
  }
  setConfig(config) {
    this._config = validateConfig(config);
    const height = Number(this._config.height);
    // Optional fixed height: every tab keeps the same card size and the panel scrolls.
    this.toggleAttribute?.("fixed-height", height > 0);
    if (height > 0) this.style?.setProperty("--dreame-card-height", `${height}px`); else this.style?.removeProperty("--dreame-card-height");
    this._generation++;
    this._discoverySerial++;
    this._pending = false; // A previous device's unfinished command is obsolete.
    this._roles = this._config.entities;
    this._detectedProfile = undefined;
    this._device = undefined;
    this._alerts = [];
    this._resolved = false;
    this._resolving = false;
    this._registryError = "";
    this._message = "";
    this._confirm = undefined;
    this._settings = undefined;
    this._choice = undefined;
    this._scrollPositions.clear();
    this._renderedView = undefined;
    this._renderedHTML = undefined;
    if (this._hass) this._discover(true);
    this._render();
  }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    const scheme = hass?.themes?.darkMode ? "dark" : "light"; // lists open in HA's dark/light mode
    if (this.style && this.style.colorScheme !== scheme) this.style.colorScheme = scheme;
    this._watchRegistry();
    if (this._config && !this._resolved && !this._resolving) this._discover();
    if (!first && this._resolved && !this._relevantChanged(hass)) return;
    this._render();
  }
  // Home Assistant hands every card a new hass object on each state change anywhere in the
  // house (several times a second). Rebuilding the card each time costs CPU, makes icons flash
  // and can swallow taps, so only redraw when one of this card's own entities or the language
  // changed (and at least every 30 s, for anything shown relative to the current time).
  _relevantChanged(hass) {
    const seen = this._seen || {};
    const next = { __lang: hass.locale?.language || hass.language, __now: seen.__now || 0 };
    let changed = next.__lang !== seen.__lang || Date.now() - next.__now > 30000;
    for (const id of Object.values(this._roles || {})) {
      if (typeof id !== "string" || !id) continue;
      next[id] = hass.states[id];
      if (next[id] !== seen[id]) changed = true;
    }
    if (changed) next.__now = Date.now();
    this._seen = next;
    return changed;
  }
  _watchRegistry() {
    const connection = this._hass?.connection;
    if (!connection?.subscribeEvents || connection === this._registryConnection) return;
    for (const unsubscribe of this._registryUnsubscribers || []) unsubscribe();
    this._registryUnsubscribers = [];
    this._registryConnection = connection;
    // Reconnects replace the Home Assistant WS connection without changing
    // card config. Always refresh device IDs on the new connection.
    this._resolved = false;
    for (const type of ["entity_registry_updated", "device_registry_updated"]) {
      Promise.resolve(connection.subscribeEvents(() => {
        registryCache.delete(connection);
        if (!this._resolving) this._discover(true);
      }, type)).then((unsubscribe) => {
        if (this._registryConnection === connection) this._registryUnsubscribers.push(unsubscribe);
        else unsubscribe();
      }).catch(() => {});
    }
  }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 12, min_columns: 6 }; }
  static getStubConfig() { return { title: "Dreame H15 Pro Heat" }; }
  static getConfigElement() { return document.createElement("dreame-device-card-editor"); }
  _t(key) { return TEXT[this._language][key] || key; }
  _opt(role, option) { return (this._language === "he" && OPTION_HE[role]?.[option]) || option; }
  get _language() { return this._config?.language || (this._hass?.language?.startsWith("he") ? "he" : "en"); }
  get _direction() { return this._language === "he" ? "rtl" : "ltr"; }
  _navIcon(back = false) {
    return `mdi:${back ? "arrow" : "chevron"}-${(this._direction === "rtl") === back ? "right" : "left"}`;
  }
  _photo() {
    const image = this._config?.image;
    if (image === "none") return "";
    if (image) return image;
    return this._profile === "H15" && !this._photoFailed ? DEFAULT_H15_IMAGE : "";
  }
  get _profile() { return this._config?.model === "H14" ? "H14" : this._detectedProfile || deviceProfile(this._device) || "H15"; }
  get _roleMap() { return profileRoles(this._profile); }
  _state(role) { return this._hass?.states?.[this._roles[role]]; }
  _online() { return this._state("online")?.state === "on"; }
  _activityTone() {
    if (!this._online()) return "offline";
    if (this._activeAlerts().length || this._reportedCode("errors") > 0 || this._reportedCode("warnings") > 0 || this._state("vacuum")?.state === "error") return "alert";
    const work = this._state("work");
    if (!work || BAD_STATES.has(work.state)) return "unknown";
    const raw = work.attributes.raw_value;
    if ([5, 26, 27, 28, 42].includes(raw)) return "cleaning";
    if ([6, 23, 24, 25, 32, 33, 34, 35].includes(raw)) return "drying";
    if ([11, 12, 30, 31, 37, 43].includes(raw)) return "paused";
    if (raw === 4 || (raw == null && this._state("charging")?.state === "on")) return "charging";
    return "idle";
  }
  _batteryTone() {
    const battery = this._state("battery");
    const value = Number(battery?.state);
    if (!battery || BAD_STATES.has(battery.state) || !Number.isFinite(value) || value < 0 || value > 100) return "unknown";
    return value <= 20 ? "low" : "normal";
  }
  _progressValue() {
    const tone = this._activityTone();
    const role = tone === "cleaning" ? "clean_progress" : tone === "drying" ? "dry_progress" : undefined;
    const state = role && this._state(role);
    if (!state || BAD_STATES.has(state.state)) return undefined;
    const value = Number(state.state);
    return Number.isFinite(value) && value >= 0 && value <= 100 ? value : undefined;
  }
  _contextReady(role) {
    if (this._profile !== "H15") return true;
    if (["mode", "suction", "water", "hot_water"].includes(role) && this._state("custom")?.state !== "on") return false;
    if (["suction", "water"].includes(role) && this._state("mode")?.attributes.raw_value !== 4 && !["Personalized", "Personalized Mode"].includes(this._state("mode")?.state)) return false;
    if (role === "suction" && this._state("hot_water")?.attributes.raw_value !== 0 && this._state("hot_water")?.state !== "Off") return false;
    return true;
  }
  _ready(role) { return this._contextReady(role) && this._online() && !this._pending && isUsable(this._state(role), this._roleMap[role]?.[0]); }
  async _discover(retry = false) {
    this._resolving = true;
    const generation = this._generation;
    const request = ++this._discoverySerial;
    const hass = this._hass;
    const isCurrent = () => generation === this._generation && request === this._discoverySerial && (hass.connection || hass) === (this._hass?.connection || this._hass);
    const cacheKey = hass.connection || hass;
    try {
      if (retry) registryCache.delete(cacheKey);
      // The cached lists hold the entities this configuration needs; another configuration reads its own.
      const key = JSON.stringify([this._config.device_id, this._config.entity, this._config.entities]);
      const cached = registryCache.get(cacheKey);
      if (!cached || cached.key !== key) registryCache.set(cacheKey, { key, lists: quickRegistry(hass, DREAME_DOMAIN, this._config) });
      const [devices, entries] = await registryCache.get(cacheKey).lists;
      if (!isCurrent()) return;
      this._entries = entries;
      this._device = resolveDevice(this._config, devices, entries);
      this._detectedProfile = deviceProfile(this._device, entries) ||
        (this._device && ["H15", "H14"].includes(this._config.model) ? this._config.model : undefined);
      this._roles = resolveRoles(this._device, entries, this._config.entities, this._detectedProfile);
      this._alerts = entries.filter((e) => this._device && e.device_id === this._device.id && e.platform === DREAME_DOMAIN &&
        /^binary_sensor\./.test(e.entity_id) && /_h15_(warn|error)_\d+_\d+$/.test(e.unique_id) && !e.disabled_by && !e.hidden_by);
      this._registryError = "";
    } catch {
      if (!isCurrent()) return;
      registryCache.delete(cacheKey);
      this._registryError = this._t("registry_error");
    } finally {
      if (isCurrent()) {
        this._resolved = true;
        this._resolving = false;
        this._render();
      }
    }
  }
  _value(role) {
    const state = this._state(role);
    if (!state || BAD_STATES.has(state.state)) return this._t(state?.state === "unavailable" ? "unavailable" : "unknown");
    if (role === "online") return this._t(state.state === "on" ? "connected" : state.state === "off" ? "disconnected" : "unknown");
    if (role === "charging") return this._t(state.state === "on" ? "yes" : "no");
    if (this._roleMap?.[role]?.[0] === "select") return this._opt(role, state.state);
    if (role === "firmware") return `${state.attributes.installed_version || ""}${state.state === "on" ? ` · ${this._t("update_available")} ${state.attributes.latest_version || ""}` : ""}`;
    // A time is shown short ("Dec 2, 11:04") so it fits on one line.
    if (state.attributes.device_class === "timestamp" && !Number.isNaN(Date.parse(state.state))) {
      try { return new Date(state.state).toLocaleString(this._hass.locale?.language || this._hass.language || undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (_) { /* fall through */ }
    }
    if (this._hass.formatEntityState) return this._hass.formatEntityState(state);
    return `${state.state}${state.attributes.unit_of_measurement ? ` ${state.attributes.unit_of_measurement}` : ""}`;
  }
  _metric(role, icon) {
    if (!this._roles[role]) return "";
    const connection = role === "online" ? ` data-connection="${this._state(role)?.state === "on" ? "online" : this._state(role)?.state === "off" ? "offline" : "unknown"}"` : "";
    return `<div class="metric metric-${role}"${connection} data-more="${escapeHTML(this._roles[role])}" role="button" tabindex="0" title="${escapeHTML(this._t(role))}: ${escapeHTML(this._value(role))}"><ha-icon icon="${icon}"></ha-icon><span>${escapeHTML(this._t(role))}</span><strong>${escapeHTML(this._value(role))}</strong></div>`;
  }
  _button(role, icon) {
    if (!this._roles[role]) return "";
    if (["resume_clean", "stop_clean", "stop_dry"].includes(role) &&
      !isUsable(this._state(role), "button")) return "";
    const setting = { start_clean: "wash_mode", start_dry: "dry_mode" }[role];
    const subtitle = setting && this._roles[setting] ? `<small>${escapeHTML(this._value(setting))}</small>` : "";
    return `<button class="action" data-command="${role}" data-active="${(role === "start_clean" && this._activityTone() === "cleaning") || (role === "start_dry" && this._activityTone() === "drying")}" ${this._ready(role) ? "" : "disabled"}><ha-icon icon="${icon}"></ha-icon><span>${escapeHTML(this._t(role))}${subtitle}</span></button>`;
  }
  _control(role) {
    if (!this._roles[role] || !this._state(role) || !this._roleMap[role]) return "";
    if (this._profile === "H15" && ["suction", "water"].includes(role) && !["Personalized", "Personalized Mode"].includes(this._state("mode")?.state) && this._state("mode")?.attributes.raw_value !== 4) return "";
    const state = this._state(role);
    const disabled = this._ready(role) ? "" : "disabled";
    let input = "";
    const label = escapeHTML(this._t(role));
    const options = state.attributes.options || [];
    if (this._roleMap[role][0] === "select") {
      input = `<button class="setting-value" data-setting="${role}" aria-label="${label}" ${disabled || (!options.length ? "disabled" : "")}>${escapeHTML(this._value(role))}<ha-icon icon="mdi:chevron-down"></ha-icon></button>`;
    } else if (this._roleMap[role][0] === "switch") {
      input = `<input aria-label="${label}" type="checkbox" role="switch" data-role="${role}" ${state.state === "on" ? "checked" : ""} ${disabled}>`;
      if (BAD_STATES.has(state.state)) input += `<small>${escapeHTML(this._value(role))}</small>`;
    } else if (role === "volume" && this._profile === "H15") {
      const level = [0, 30, 60].indexOf(Number(state.state));
      const known = !BAD_STATES.has(state.state) && level >= 0;
      const levels = [this._t("silent"), this._t("low"), this._t("high")];
      input = `<div class="volume" dir="${this._direction}"><input dir="${this._direction}" aria-label="${label}" aria-valuetext="${escapeHTML(known ? levels[level] : this._t("unknown"))}" type="range" min="0" max="2" step="1" data-role="volume" value="${known ? level : 0}" ${known ? disabled : "disabled"}>
        <div class="levels">${levels.map((l, i) => `<span class="${known && level === i ? "selected" : ""}">${l}</span>`).join("")}</div>${known ? "" : `<small>${escapeHTML(this._value(role))}</small>`}</div>`;
    } else if (role === "schedule_time") {
      const raw = Number(state.state);
      const time = !BAD_STATES.has(state.state) && Number.isInteger(raw) && raw >= 0 && raw < 86400 ? `${String(Math.floor(raw / 3600)).padStart(2, "0")}:${String(Math.floor(raw / 60) % 60).padStart(2, "0")}` : "";
      input = `<input aria-label="${label}" type="time" step="60" data-role="${role}" value="${time}" ${disabled}>`;
    }
    if (!input && this._roleMap[role][0] === "number") {
      const { min, max, step } = state.attributes;
      const known = !BAD_STATES.has(state.state) && Number.isFinite(Number(state.state));
      input = `<input aria-label="${label}" type="range" min="${escapeHTML(min)}" max="${escapeHTML(max)}" step="${escapeHTML(step)}" data-role="${role}" value="${escapeHTML(known ? state.state : min)}" ${known ? disabled : "disabled"}><small>${escapeHTML(this._value(role))}</small>`;
    }
    return `<div class="row"><span>${label}</span><div class="input">${input}</div></div>`;
  }
  _alertEntries() {
    const entries = [...this._alerts];
    for (const role of ["clean_empty", "clean_empty_error", "dirty_missing", "dirty_full", "dirty_cleaning", "dirty_blocked", "filter_worn", "brush_worn"]) {
      const id = this._roles[role];
      if (id && !entries.some((e) => e.entity_id === id)) entries.push({ entity_id: id, original_name: this._t(role) });
    }
    return entries;
  }
  _activeAlerts() {
    return this._alertEntries().filter((e) => this._hass.states[e.entity_id]?.state === "on");
  }
  _reportedCode(role) {
    const state = this._state(role);
    if (!state || BAD_STATES.has(state.state)) return undefined;
    const raw = state.attributes.raw_value;
    if (!(typeof raw === "number" || typeof raw === "string" && /^\d+$/.test(raw))) return undefined;
    const value = Number(raw);
    return Number.isSafeInteger(value) && value >= 0 ? value : undefined;
  }
  _faultNotice() {
    const active = this._activeAlerts();
    if (!active.length && !(this._reportedCode("errors") > 0) && !(this._reportedCode("warnings") > 0) && this._state("vacuum")?.state !== "error") return "";
    const fault = active.find((e) => /_h15_error_/.test(e.unique_id || "") || ["clean_empty_error", "dirty_missing", "dirty_full", "dirty_blocked"].some((r) => this._roles[r] === e.entity_id));
    const chosen = fault || (this._reportedCode("errors") > 0 || this._state("vacuum")?.state === "error" ? undefined : active[0]);
    const label = chosen ? this._hass.states[chosen.entity_id].attributes.friendly_name || chosen.original_name : this._t(this._reportedCode("errors") > 0 || this._state("vacuum")?.state === "error" ? "fault_reported" : "warning_reported");
    return `<button class="fault-notice" data-tab="maintenance"><ha-icon icon="mdi:alert-circle-outline"></ha-icon><span>${escapeHTML(label)}<small>${this._t("show_maintenance")}</small></span><ha-icon icon="${this._navIcon()}"></ha-icon></button>`;
  }
  _tank(kind) {
    const roles = kind === "clean" ? ["clean_empty", "clean_empty_error"] : ["dirty_full", "dirty_missing", "dirty_blocked", "dirty_cleaning"];
    const active = this._online() ? roles.filter((r) => this._state(r)?.state === "on") : [];
    const complete = this._online() && roles.every((r) => ["on", "off"].includes(this._state(r)?.state));
    const rawTankState = kind === "dirty" && this._online() ? this._state("dirty_tank_status")?.state?.toLowerCase() : undefined;
    const knownTankState = rawTankState === "normal" || rawTankState === "full";
    const tankFull = rawTankState === "full";
    const value = active.length ? [...new Set(active.map((r) => this._t(r)))].join(" · ")
      : knownTankState ? this._t(tankFull ? "dirty_full" : "tank_normal")
        : this._t(complete ? "tank_no_alert" : "unknown");
    const indicatorsComplete = complete || knownTankState;
    // A compact tile; tap it for the tank's own sensor. The notes about what the device reports move to the tooltip.
    const sensor = this._roles[kind === "clean" ? "clean_empty" : this._roles.dirty_tank_status ? "dirty_tank_status" : "dirty_full"];
    const tip = `${this._t(`${kind}_tank`)}: ${value}. ${!indicatorsComplete ? `${this._t("tank_partial")} ` : ""}${this._t("tank_note")}`;
    return `<div class="mtile tank" data-alert="${active.length > 0 || tankFull}" ${sensor ? `data-more="${escapeHTML(sensor)}" role="button" tabindex="0"` : ""} title="${escapeHTML(tip)}"><ha-icon icon="${kind === "clean" ? "mdi:water-outline" : "mdi:water-alert-outline"}"></ha-icon><span class="txt"><span class="k">${this._t(`${kind}_tank`)}</span><span class="v">${escapeHTML(value)}</span></span></div>`;
  }
  _alertList() {
    const active = this._activeAlerts();
    const decoded = [...new Set(["errors", "warnings"].flatMap((role) => {
      const state = this._state(role);
      if (!state || BAD_STATES.has(state.state)) return [];
      const values = state.attributes.active_alerts || state.attributes.alerts || [];
      return Array.isArray(values) ? values.filter((v) => typeof v === "string") : [];
    }))];
    const errorsSensor = this._roles.errors || this._roles.warnings;
    const decodedHTML = decoded.map((text) => `<div class="alert" ${errorsSensor ? `data-more="${escapeHTML(errorsSensor)}" role="button" tabindex="0"` : ""}><ha-icon icon="mdi:alert-outline"></ha-icon>${escapeHTML(text)}</div>`).join("");
    const reported = this._reportedCode("errors") > 0 || this._reportedCode("warnings") > 0 || this._state("vacuum")?.state === "error";
    const missingFault = (this._reportedCode("errors") > 0 || this._state("vacuum")?.state === "error") && !active.some((e) => /_h15_error_/.test(e.unique_id || "") || ["clean_empty_error", "dirty_missing", "dirty_full", "dirty_blocked"].some((r) => this._roles[r] === e.entity_id));
    // No alert entries means no verification, not a healthy device.
    const entries = this._alertEntries();
    const unknown = !entries.length || entries.some((e) => !["on", "off"].includes(this._hass.states[e.entity_id]?.state)) || this._reportedCode("errors") === undefined || this._reportedCode("warnings") === undefined;
    return `${decodedHTML}${!decoded.length && active.length ? active.map((e) => `<div class="alert" data-more="${escapeHTML(e.entity_id)}" role="button" tabindex="0"><ha-icon icon="mdi:alert-outline"></ha-icon>${escapeHTML(this._hass.states[e.entity_id].attributes.friendly_name || e.original_name || e.entity_id)}</div>`).join("") : !decoded.length && reported ? `<div class="alert">${this._t(this._reportedCode("errors") > 0 || this._state("vacuum")?.state === "error" ? "fault_reported" : "warning_reported")}</div>` : !decoded.length ? `<p class="muted">${escapeHTML(this._t("no_alerts"))}</p>` : ""}
      ${active.length && missingFault ? `<div class="alert">${this._t("fault_reported")}</div>` : ""}${unknown ? `<p class="muted">${escapeHTML(this._t("alert_unknown"))}</p>` : ""}`;
  }
  _consumable(role, reset) {
    const state = this._state(role);
    if (!state) return "";
    const { percent, hours, required } = this._maintenanceState(role);
    const value = percent !== undefined ? `${percent}% ${this._t("remaining")}` : hours !== undefined ? `~${hours} h ${this._t("remaining")}` : this._t("unknown");
    // One line per part: its life left as a bar, what that means, and its reset button; tap the line for the sensor.
    const status = this._t(required ? "maintenance_required" : percent === undefined ? hours === undefined ? "maintenance_percent_unknown" : "maintenance_hours_unknown" : "maintenance_counter_ok");
    return `<div class="mtile part" data-maintenance="${required ? "required" : percent === undefined ? "unknown" : "normal"}" data-more="${escapeHTML(this._roles[role])}" role="button" tabindex="0" title="${escapeHTML(`${this._t(role)}: ${value} — ${status}`)}"><ha-icon icon="${role === "filter" ? "mdi:air-filter" : "mdi:brush"}"></ha-icon>
      <span class="txt"><span class="top"><span class="k">${escapeHTML(this._t(role))}</span><span class="v">${escapeHTML(value)}</span></span>${percent !== undefined ? `<span class="bar" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHTML(this._t(role))}"><i style="width:${percent}%"></i></span>` : ""}<small class="maintenance-status">${status}</small></span>
      ${this._button(reset, "mdi:restart")}</div>`;
  }
  _maintenanceState(role) {
    const state = this._state(role);
    let percent;
    const hours = this._reportedHours(role, state);
    if (state && !BAD_STATES.has(state.state) && state.attributes.full_life_source !== "unknown") {
      // Use verified attributes or an explicitly selected percentage sensor.
      // Never infer a maximum lifetime from the remaining hours.
      const raw = state.attributes.percent_remaining ?? (state.attributes.unit_of_measurement === "%" ? state.state : undefined);
      if (typeof raw === "number" || typeof raw === "string" && /^\d+(\.\d+)?$/.test(raw)) {
        const value = Number(raw);
        if (Number.isFinite(value) && value >= 0 && value <= 100) percent = value;
      }
    }
    return { percent, hours, required: this._state(`${role}_worn`)?.state === "on" || percent !== undefined && percent <= MAINTENANCE_THRESHOLD };
  }
  _reportedHours(role, state) {
    const candidates = [state];
    const registryEntry = this._entries.find((entry) => entry.entity_id === this._roles[role]);
    if (registryEntry?.unique_id?.endsWith("_percent")) {
      const baseUniqueId = registryEntry.unique_id.slice(0, -"_percent".length);
      const base = this._entries.find((entry) => entry.device_id === registryEntry.device_id && entry.unique_id === baseUniqueId && !entry.disabled_by && !entry.hidden_by);
      if (base?.entity_id && this._hass?.states?.[base.entity_id]) candidates.push(this._hass.states[base.entity_id]);
    }
    for (const candidate of candidates) {
      if (!candidate) continue;
      const rawMinutes = candidate.attributes?.minutes_remaining;
      const minutes = rawMinutes === null || rawMinutes === undefined || rawMinutes === "" ? NaN : Number(rawMinutes);
      if (Number.isFinite(minutes) && minutes >= 0) return Math.round(minutes / 60);
      const rawHours = candidate.attributes?.hours_remaining ?? (candidate.attributes?.unit_of_measurement === "h" ? candidate.state : undefined);
      const hours = rawHours === null || rawHours === undefined || rawHours === "" ? NaN : Number(rawHours);
      if (Number.isFinite(hours) && hours >= 0 && !BAD_STATES.has(candidate.state)) return Math.round(hours);
    }
    return undefined;
  }
  _maintenanceNotice() {
    const due = ["filter", "brush"].filter((role) => this._maintenanceState(role).required);
    if (!due.length) return "";
    return `<button class="maintenance-notice" data-tab="maintenance"><ha-icon icon="mdi:tools"></ha-icon><span>${this._t("maintenance_due")} — ${due.map((r) => this._t(r)).join(" · ")}</span><ha-icon icon="${this._navIcon()}"></ha-icon></button>`;
  }
  _home() {
    const active = ["clean_progress", "dry_progress"].filter((r) => { const v = Number(this._state(r)?.state); return Number.isFinite(v) && v > 0; });
    const record = ["clean_today", "clean_week", "clean_sessions", "last_clean"].some((r) => this._roles[r]);
    return `<div class="actions">${this._button("start_clean", "mdi:water-sync")}${this._button("resume_clean", "mdi:play")}${this._button("stop_clean", "mdi:stop")}${this._button("start_dry", "mdi:hair-dryer")}${this._button("stop_dry", "mdi:stop")}</div>
      ${active.length ? `<div class="metrics">${active.map((r) => this._metric(r, r === "clean_progress" ? "mdi:water-sync" : "mdi:hair-dryer")).join("")}</div>` : ""}
      ${record ? `<button class="setting-group" data-group="record"><div><strong>${this._t("cleaning_record")}</strong><small>${escapeHTML(this._value("clean_today"))} · ${escapeHTML(this._value("last_clean"))}</small></div><ha-icon icon="${this._navIcon()}"></ha-icon></button>` : ""}`;
  }
  _panel() {
    const back = (title) => `<div class="subheading"><button data-back aria-label="${this._t("back")}"><ha-icon icon="${this._navIcon(true)}"></ha-icon></button><strong>${escapeHTML(title)}</strong></div>`;
    if (this._choice) {
      const options = this._state(this._choice)?.attributes.options || [];
      return `${back(this._t(this._choice))}
        <div class="choice-list">${options.map((option) => `<button data-option="${escapeHTML(option)}" aria-pressed="${option === this._draftOption}" ${this._ready(this._choice) ? "" : "disabled"}><span>${escapeHTML(this._opt(this._choice, option))}</span><ha-icon icon="${option === this._draftOption ? "mdi:check-circle" : "mdi:circle-outline"}"></ha-icon></button>`).join("")}</div>
        <button class="save-choice" data-save-option ${this._ready(this._choice) && options.includes(this._draftOption) ? "" : "disabled"}>${this._t("save")}</button>`;
    }
    const controls = (roles) => roles.map((role) => this._control(role)).join("");
    const metrics = (items) => { const body = items.map(([role, icon]) => this._metric(role, icon)).join(""); return body ? `<div class="metrics">${body}</div>` : ""; };
    const group = (key, roles, subtitle) => roles.some((r) => this._roles[r]) ? `<button class="setting-group" data-group="${key}"><div><strong>${this._t(key)}</strong><small>${escapeHTML(subtitle)}</small></div><ha-icon icon="${this._navIcon()}"></ha-icon></button>` : "";
    const sub = {
      customize: ["mode", "suction", "water", "hot_water"],
      wash_dry_mode: ["wash_mode", "dry_mode"],
      advanced: ["repeat", "schedule_time", "moisture"],
      voice_settings: ["language", "volume"],
    };
    if (this._settings === "record") {
      const dirt = this._state("clean_today");
      const split = dirt && !BAD_STATES.has(dirt.state) ? ["light", "moderate", "heavy"].map((lvl) => `${this._t("dirt_" + lvl)} ${dirt.attributes[lvl + "_dirt_percent"] ?? 0}%`).join(" · ") : "";
      return `${back(this._t("cleaning_record"))}${metrics([["clean_today", "mdi:timer-outline"], ["clean_week", "mdi:calendar-week"], ["clean_sessions", "mdi:counter"], ["last_clean", "mdi:history"], ["clean_count", "mdi:counter"]])}${split ? `<h3>${this._t("dirt_level")}</h3><p class="muted">${escapeHTML(split)}</p>` : ""}`;
    }
    if (sub[this._settings]) {
      const body = controls(sub[this._settings]);
      return `${back(this._t(this._settings))}${body || `<p class="muted">${this._t("empty")}</p>`}${this._settings === "advanced" ? `<p class="muted">${this._t("schedule_note")}</p>` : ""}`;
    }
    if (this._tab === "mop") {
      const custom = this._state("custom")?.state === "on";
      return `${controls(["custom"])}${group("customize", sub.customize, custom ? this._value("mode") : "")}${controls(["temperature"])}` || `<p class="muted">${this._t("empty")}</p>`;
    }
    if (this._tab === "washdry") {
      return `${controls(["auto_dry", "smart_dry"])}${group("wash_dry_mode", sub.wash_dry_mode, ["wash_mode", "dry_mode"].filter((r) => this._roles[r]).map((r) => this._value(r)).join(" · "))}${controls(["auto_wash", "protection", ...(this._profile === "H14" ? ["timed_dry"] : [])])}${group("advanced", sub.advanced, this._value("repeat"))}`;
    }
    if (this._tab === "devset") {
      return `${group("voice_settings", sub.voice_settings, this._value("language"))}${controls(["traction", "arm", "arm_smart", "arm_hot", "arm_suction", "arm_custom"])}${metrics([["firmware", "mdi:chip"]])}`;
    }
    const parts = `${this._consumable("filter", "reset_filter")}${this._consumable("brush", "reset_brush")}`;
    return `<h3>${this._t("tanks")}</h3><div class="mgrid">${this._tank("clean")}${this._tank("dirty")}</div>${parts ? `<h3>${this._t("parts")}</h3><div class="mlist">${parts}</div>` : ""}<h3>${this._t("alerts")}</h3>${this._alertList()}`;
  }
  _render() {
    if (!this._config || !this._hass) return;
    const view = this._viewKey();
    // Keep the scroller DOM alive throughout touch/momentum scrolling.
    if (this._scrolling && view === this._renderedView) { this._renderDeferred = true; return; }
    // Don't replace a select/range/time input while the user is interacting.
    const focused = this.shadowRoot.activeElement;
    if (focused && ["INPUT", "SELECT"].includes(focused.tagName)) return;
    this._advanced = this.shadowRoot.querySelector("details")?.open ?? this._advanced;
    const ready = Object.keys(this._roles).length > 0;
    const title = this._config.title || this._device?.name_by_user || this._device?.name || "Dreame H15 Pro Heat";
    const photo = this._photo();
    const image = photo ? `<img class="device-photo" src="${escapeHTML(photo)}" alt="${escapeHTML(title)}">` : DEVICE_ART;
    const progress = this._progressValue();
    const ring = progress === undefined ? "" : `<svg class="progress-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" pathLength="100"></circle><circle class="progress-value" cx="50" cy="50" r="45" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 - progress}"></circle></svg>`;
    const progressLabel = progress === undefined ? "" : `<div class="progress-label" role="progressbar" aria-label="${escapeHTML(this._t(this._activityTone() === "cleaning" ? "clean_progress" : "dry_progress"))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}">${progress}%</div>`;
    const logo = this._config.logo === "none" ? "" : this._config.logo || DREAME_BADGE_LOGO;
    const badge = `<div class="device-badge"><div class="hero">${ring}${image}</div>${progressLabel}</div>`;
    const confirm = this._confirm ? `<div class="confirmation" role="alertdialog" aria-label="${this._t(this._confirm)}"><p>${this._t("reset_confirm")}</p><div class="actions"><button data-cancel>${this._t("cancel")}</button><button data-confirm class="danger">${this._t("confirm")}</button></div></div>` : "";
    const html = `<style>${DREAME_STYLES}</style><ha-card dir="${this._direction}" data-device-state="${this._activityTone()}" data-battery="${this._batteryTone()}" data-dark-mode="${Boolean(this._hass?.themes?.darkMode)}">
      <header class="${logo ? "with-logo" : ""}">${logo ? `<div class="badge"><img src="${escapeHTML(logo)}" alt="Dreame"></div>` : ""}<div class="heading">${logo ? "" : `<div class="dreame-brand logo-failed" dir="ltr"><span class="dreame-brand-fallback">DREAME · WET &amp; DRY</span></div>`}<h2>${escapeHTML(title)}</h2><div class="activity">${this._roles.work ? `<span class="lnk" data-more="${escapeHTML(this._roles.work)}" role="button" tabindex="0">${escapeHTML(this._value("work"))}</span>` : escapeHTML(this._value("work"))}</div>${this._roles.vacuum ? `<button class="native-link" data-native>${this._t("native")}</button>` : ""}</div>${logo ? "" : badge}</header>
      ${logo ? `<div class="top"><div class="device-pic">${image}${progressLabel}</div><div class="summary">${this._metric("battery", "mdi:battery")}${this._metric("online", "mdi:wifi")}</div></div>` : `<div class="summary">${this._metric("battery", "mdi:battery")}${this._metric("online", "mdi:wifi")}</div>`}
      ${this._faultNotice()}
      ${this._maintenanceNotice()}
      ${ready ? this._home() : ""}
      <nav role="tablist" aria-label="Dreame">${["mop", "washdry", "devset", "maintenance"].map((tab) => `<button role="tab" id="tab-${tab}" aria-controls="device-panel" aria-selected="${this._tab === tab}" data-tab="${tab}">${this._t(tab === "maintenance" ? "maintenance" : "tab_" + tab)}</button>`).join("")}</nav>
      ${this._registryError ? `<p class="notice">${escapeHTML(this._registryError)} <button data-retry>${this._t("retry")}</button></p>` : ""}
      ${!ready ? `<p class="notice">${this._t(this._resolving ? "loading" : "setup")} ${!this._resolving ? `<button data-retry>${this._t("retry")}</button>` : ""}</p>` : ""}
      ${ready && !this._online() ? `<p class="notice">${this._t("offline")}</p>` : ""}
      ${this._message ? `<p class="notice" role="status">${escapeHTML(this._message)}</p>` : ""}
      ${confirm}<div id="device-panel" role="tabpanel" aria-labelledby="tab-${this._tab}" class="panel">${ready ? this._panel() : ""}</div>
      </ha-card>`;
    // Unrelated HA updates must not recreate controls or reset scrolling.
    if (html === this._renderedHTML) return;
    const previousPanel = this.shadowRoot.querySelector("#device-panel");
    if (previousPanel && this._renderedView) this._scrollPositions.set(this._renderedView, previousPanel.scrollTop);
    paintShadow(this.shadowRoot, html);
    this._renderedHTML = html;
    this._renderedView = view;
    const panel = this.shadowRoot.querySelector("#device-panel");
    if (panel) panel.scrollTop = this._scrollPositions.get(view) || 0;
    // The photo element is kept between updates: listen to it once.
    const hero = this.shadowRoot.querySelector(".hero img");
    if (hero && !hero.__fallbackBound) {
      hero.__fallbackBound = true;
      hero.addEventListener("error", (event) => { event.target.parentNode.innerHTML = DEVICE_ART; }, { once: true });
    }
  }
  _click(event) {
    const more = event.target.closest("[data-more]");
    if (more && !event.target.closest("button")) {
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: more.dataset.more }, bubbles: true, composed: true }));
      return;
    }
    const target = event.target.closest("button");
    if (!target || target.disabled) return;
    if (target.dataset.tab) {
      this._tab = target.dataset.tab;
      this._confirm = undefined;
      this._settings = undefined;
      this._choice = undefined;
      this._render();
      this.shadowRoot.querySelector(`[data-tab="${this._tab}"]`)?.focus({ preventScroll: true });
    } else if (target.hasAttribute("data-native") && this._roles.vacuum) {
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: this._roles.vacuum }, bubbles: true, composed: true }));
    } else if (target.dataset.group) {
      this._settings = target.dataset.group;
      this._message = "";
      this._render();
    } else if (target.dataset.setting && this._ready(target.dataset.setting)) {
      this._choice = target.dataset.setting;
      this._draftOption = this._state(this._choice)?.state;
      this._render();
    } else if (target.hasAttribute("data-option")) {
      if (!this._choice || !this._state(this._choice)?.attributes.options?.includes(target.dataset.option)) return;
      this._draftOption = target.dataset.option;
      this._render();
    } else if (target.hasAttribute("data-save-option")) {
      if (!this._choice) return;
      this._act(this._choice, this._draftOption);
    } else if (target.hasAttribute("data-back")) {
      if (this._choice) this._choice = undefined;
      else this._settings = undefined;
      this._render();
    } else if (target.hasAttribute("data-retry")) this._discover(true);
    else if (target.hasAttribute("data-cancel")) { this._confirm = undefined; this._render(); }
    else if (target.hasAttribute("data-confirm")) {
      const role = this._confirm;
      this._confirm = undefined;
      this._act(role, undefined, true);
    } else if (target.dataset.command) {
      const role = target.dataset.command;
      if (!this._ready(role)) return;
      if (role.startsWith("reset_")) { this._confirm = role; this._render(); }
      else this._act(role);
    }
  }
  _change(event) {
    const target = event.target;
    const role = target.dataset.role;
    if (!role) return;
    let value = target.type === "checkbox" ? target.checked : target.value;
    if (role === "schedule_time") {
      if (!/^\d{2}:\d{2}$/.test(value)) return;
      const [hours, minutes] = value.split(":").map(Number);
      if (hours > 23 || minutes > 59) return;
      value = hours * 3600 + minutes * 60;
    }
    if (role === "volume" && this._profile === "H15") value = [0, 30, 60][Number(value)] ?? value;
    target.blur();
    this._act(role, value);
  }
  async _act(role, value, confirmed = false) {
    if (!this._ready(role) || (role.startsWith("reset_") && !confirmed)) return;
    const generation = this._generation;
    try {
      const [domain, service, data] = serviceFor(role, this._state(role), value, this._roleMap);
      this._pending = true;
      this._message = "";
      this._render();
      await this._hass.callService(domain, service, { entity_id: this._roles[role], ...data });
      if (generation === this._generation) {
        this._message = this._t("waiting");
        if (this._choice === role) this._choice = undefined;
      }
    } catch (err) {
      if (generation === this._generation) this._message = `${this._t("error")}: ${err.message || err}`;
    } finally {
      if (generation === this._generation) {
        this._pending = false;
        this._render();
      }
    }
  }
}

const DREAME_STYLES = `
  :host{display:block;font-family:var(--paper-font-body1_-_font-family,system-ui);color:var(--primary-text-color)}
  ha-card{display:block; overflow:hidden; border:1px solid var(--divider-color); box-sizing:border-box}
  .dreame-brand{display:flex;justify-content:flex-start;align-items:center;direction:ltr;text-align:left;min-height:20px;max-height:22px}.dreame-brand img{display:block;width:120px;height:18px;max-width:100%;object-fit:contain;background:transparent;padding:0;border-radius:0;box-sizing:border-box}.dreame-brand-fallback{display:none;font-size:14px;font-weight:700;letter-spacing:.06em;line-height:20px;white-space:nowrap}/* Transparent official SVG wordmark; gentle light outline retains readability in dark HA themes without a white rectangle. */ha-card[data-dark-mode=true] .dreame-brand img{filter:invert(1) hue-rotate(180deg)}.dreame-brand.logo-failed img{display:none}.dreame-brand.logo-failed .dreame-brand-fallback{display:inline}
  .summary,.metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:20px}.metric{display:grid;grid-template-columns:24px 1fr;gap:6px 10px;align-items:center;padding:12px;border-radius:16px;background:var(--secondary-background-color);min-width:0}.metric ha-icon{grid-row:span 2;color:var(--primary-color)}.metric span{font-size:11px;color:var(--secondary-text-color)}.metric strong{font-size:15px;overflow-wrap:anywhere}.hero svg{height:100%;max-width:100%}.hero img{height:100%;max-width:100%;object-fit:contain}
  nav{display:flex; background:var(--secondary-background-color)}nav button{flex:1; min-width:0; border:0; background:transparent}
  button,input,select{font:inherit;color:inherit}option{background-color:var(--primary-background-color,#fff);color:var(--primary-text-color,#111)}button{cursor:pointer;border:1px solid var(--divider-color);border-radius:12px;background:var(--secondary-background-color);min-height:44px;padding:10px 14px}button:disabled,input:disabled,select:disabled{opacity:.45;cursor:not-allowed}.action{display:flex; align-items:center; justify-content:center; gap:7px; flex:1 1 120px}.action ha-icon{--mdc-icon-size:20px;color:var(--primary-color)}.row>span:first-child{flex:1;min-width:0}.input{flex:0 1 58%;min-width:0}.input select{width:100%;text-overflow:ellipsis}.input:has(input[type=checkbox]){flex:none;display:flex;align-items:center;gap:8px}input[type=range]{width:100%;accent-color:var(--primary-color);min-height:32px;margin:0}.levels{display:flex; justify-content:space-between; color:var(--secondary-text-color)}.levels .selected{color:var(--primary-color);font-weight:700}.notice,.confirmation{font-size:13px;line-height:1.6;padding:12px;border-radius:12px;background:var(--secondary-background-color)}.notice button{font-size:12px}.alert{display:flex;align-items:center;gap:8px;font-size:13px;padding:10px 12px;margin-bottom:8px;background:color-mix(in srgb,var(--error-color) 12%,transparent);color:var(--error-color);border-radius:12px}.alert ha-icon,.danger{color:var(--error-color)}.consumable{border:1px solid var(--divider-color)}.consumable .row{border:0}.consumable small{display:block;margin:4px 0 12px}.consumable .action{width:100%}
  /* Compact native-card presentation; HA theme owns the colors and surface. */
  ha-card{padding:16px;border-radius:var(--ha-card-border-radius,18px)}
  header{display:flex;direction:ltr;align-items:center;justify-content:space-between;gap:12px;text-align:start;min-height:82px}
  .heading{flex:1;min-width:0;direction:ltr;text-align:left}.eyebrow{font-size:9px;letter-spacing:.14em}h2{font-size:19px;margin:6px 0;overflow-wrap:anywhere}.hero svg,.hero img{width:100%;height:100%;object-fit:contain}
  .summary{display:flex;flex-wrap:wrap;gap:16px;margin:8px 0 14px}.summary .metric{display:flex;gap:6px;padding:0;background:transparent;border-radius:0}.summary .metric span{font-size:11px}.summary .metric strong{font-size:12px;font-weight:500}.summary ha-icon{--mdc-icon-size:16px}
  nav{border-radius:10px;padding:3px;gap:2px}nav button{font-size:11px;border-radius:8px;padding:8px 4px;min-height:40px}nav button[aria-selected=true]{background:var(--pick-bg);color:var(--pick-fg);box-shadow:var(--pick-ring);font-weight:600}
  .panel{padding-top:12px}.actions{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.action{flex-basis:105px;font-size:11px;min-height:44px;padding:8px;border-radius:10px}.row{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--divider-color);padding:8px 0;gap:10px;font-size:12px}.input{flex-basis:54%}select,input[type=time]{border:1px solid var(--divider-color);background:var(--secondary-background-color);min-height:44px;box-sizing:border-box;max-width:100%;padding:7px;font-size:12px;border-radius:8px}.levels{font-size:10px}
  details{margin-top:6px}summary{cursor:pointer;min-height:44px;line-height:44px;font-size:12px}h3{font-size:14px;margin:16px 0 8px}.metrics{margin-top:0;gap:8px}.metrics .metric strong{font-size:13px}
  /* Pop-up tiles: same proportions as the rest of the card; one line each, the text shrinks a little before it is cut. */
  .metrics .metric{padding:8px 10px;border-radius:12px;grid-template-columns:18px minmax(0,1fr);gap:2px 8px}.metrics .metric ha-icon{--mdc-icon-size:18px}
  .metrics .metric span,.metrics .metric strong{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;overflow-wrap:normal}
  /* Tabs: one line each; a long name shrinks a little instead of wrapping or being cut. */
  nav button{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .consumable{padding:4px 10px 10px;border-radius:12px;margin-bottom:10px}.notice,.confirmation,.alert{font-size:12px;padding:10px}.muted,small{color:var(--secondary-text-color);line-height:1.6;font-size:11px}footer{text-align:center;color:var(--secondary-text-color);line-height:1.6;margin-top:10px;font-size:9px}
  @media(max-width:380px){ha-card{padding:12px}.row{gap:8px}.input{flex-basis:54%}.hero{height:72px;flex-basis:54px}.metric strong{font-size:12px}}
  .panel{max-height:340px;overflow-y:auto;overscroll-behavior:auto;scrollbar-width:thin;-webkit-overflow-scrolling:touch;overflow-anchor:none}
  /* Mobile uses Home Assistant's page scrolling: never trap or clip the bottom
     settings rows and footer behind a 340px nested scroll region on iPhone. */
  @media(max-width:600px){.panel{max-height:none;overflow:visible;overscroll-behavior:auto}}
  /* Optional fixed card height (config: height): the card keeps one size on every tab and the panel scrolls. */
  :host([fixed-height]) ha-card{height:var(--dreame-card-height);display:flex;flex-direction:column}:host([fixed-height]) ha-card>*{flex-shrink:0}:host([fixed-height]) .panel{flex:1 1 0;min-height:0;max-height:none;overflow-y:auto;overscroll-behavior:auto}
  /* Rows and the Back button keep rounded corners, so the hover glow is round too, never a square. */
  .setting-group{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;background:transparent;text-align:start;border:0;font-size:12px;border-bottom:0;box-shadow:inset 0 -1px var(--divider-color);border-radius:10px;padding:10px 8px}
  /* Room around the scrolling list, so a glow at its edge isn't cut off. */
  .panel{padding-inline:6px;margin-inline:-6px;padding-bottom:6px}
  .setting-group strong{font-weight:500}.setting-group small{display:block;font-size:10px;margin-top:4px;color:var(--secondary-text-color)}.setting-group ha-icon{--mdc-icon-size:18px;color:var(--secondary-text-color)}
  .setting-value{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;font-size:11px;padding:7px;text-align:start;overflow-wrap:anywhere}.setting-value ha-icon{--mdc-icon-size:16px;flex-shrink:0}
  .subheading{display:flex;align-items:center;gap:10px;font-size:13px;margin-bottom:8px}.subheading button{width:34px;height:34px;min-height:34px;border-radius:50%;display:grid;place-items:center;flex:none;padding:8px;border:0;background:transparent}.subheading ha-icon{--mdc-icon-size:20px}
  .choice-list{display:grid;gap:8px}.choice-list button{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:12px;text-align:start;padding:12px}.choice-list button[aria-pressed=true]{border-color:transparent;background:var(--pick-bg);color:var(--pick-fg);box-shadow:var(--pick-ring);font-weight:600}.choice-list ha-icon{--mdc-icon-size:20px}
  .save-choice{width:100%;margin-top:12px;font-size:12px}
  .action small{display:block;font-size:9px;line-height:1.4;margin-top:3px}
  /* Semantic state colors follow HA themes; no fixed app gold/green accents. */
  ha-card{--dreame-activity-color:var(--secondary-text-color)}
  ha-card[data-device-state=cleaning]{--dreame-activity-color:var(--state-vacuum-cleaning-color,var(--state-active-color,var(--primary-color)))}
  ha-card[data-device-state=drying]{--dreame-activity-color:var(--state-fan-active-color,var(--state-active-color,var(--primary-color)))}
  ha-card[data-device-state=charging]{--dreame-activity-color:var(--state-binary_sensor-battery_charging-on-color,var(--state-active-color,var(--primary-color)))}
  ha-card[data-device-state=paused]{--dreame-activity-color:var(--state-vacuum-paused-color,var(--warning-color,var(--primary-color)))}
  ha-card[data-device-state=alert]{--dreame-activity-color:var(--state-binary_sensor-problem-on-color,var(--error-color))}
  .activity{font-size:14px;min-height:18px;color:var(--dreame-activity-color)}.metric ha-icon,.action ha-icon{color:var(--secondary-text-color)}
  .action[data-active=true] ha-icon{color:var(--dreame-activity-color)}
  .metric-clean_progress ha-icon,.metric-dry_progress ha-icon{color:var(--dreame-activity-color)}
  ha-card[data-device-state=charging] .metric-charging ha-icon{color:var(--dreame-activity-color)}
  ha-card[data-battery=low] .metric-battery ha-icon{color:var(--state-sensor-battery-low-color,var(--warning-color,var(--error-color)))}
  ha-card[data-device-state=offline] .metric-online{color:var(--disabled-text-color,var(--secondary-text-color));opacity:.65}
  .consumable progress{width:100%;height:8px;accent-color:var(--success-color,var(--primary-color))}
  /* Inherit the theme surface exactly; transparency/blur are theme decisions. */
  ha-card{position:relative;background:var(--ha-card-background,var(--card-background-color));box-shadow:var(--ha-card-box-shadow,none);border-color:var(--ha-card-border-color,var(--divider-color));backdrop-filter:var(--ha-card-backdrop-filter,var(--card-backdrop-filter,none));-webkit-backdrop-filter:var(--ha-card-backdrop-filter,var(--card-backdrop-filter,none))}
  ha-card{--dreame-badge-size:100px}
  .device-badge{flex:0 0 calc(var(--dreame-badge-size) + 4px);text-align:center}.hero{display:flex;justify-content:center;flex:0 0 62px;position:relative;width:var(--dreame-badge-size);height:var(--dreame-badge-size);margin:auto;border-radius:50%;background:var(--secondary-background-color)}
  .hero>svg:not(.progress-ring),.hero>img{position:absolute;inset:5px;width:calc(var(--dreame-badge-size) - 10px);height:calc(var(--dreame-badge-size) - 10px);object-fit:contain}
  .hero .progress-ring{position:absolute;inset:0;width:var(--dreame-badge-size);height:var(--dreame-badge-size);overflow:visible;transform:rotate(-90deg)}
  .progress-ring circle{fill:none;stroke:var(--divider-color);stroke-width:3}.progress-ring .progress-value{stroke:var(--dreame-activity-color);stroke-linecap:round}
  .progress-label{font-size:10px;color:var(--dreame-activity-color);margin-top:3px}
  .summary .metric-online{padding:4px 8px;border-radius:14px;background:var(--secondary-background-color)}
  @media(max-width:380px){ha-card{--dreame-badge-size:92px}}
  /* The badge is always a circle. Leftover dashboard overrides (for example a card_mod ".hero{height:300px !important}" from the old large-image layout) used to stretch it whenever card-mod re-applied after a re-render or scroll. Size it with --dreame-badge-size instead. */
  ha-card .device-badge>.hero{width:var(--dreame-badge-size)!important;height:var(--dreame-badge-size)!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;aspect-ratio:1/1;flex:none!important;margin:auto!important;padding:0!important;border-radius:50%!important}
  ha-card .device-badge>.hero>img,ha-card .device-badge>.hero>svg:not(.progress-ring){position:absolute!important;inset:5px!important;width:calc(var(--dreame-badge-size) - 10px)!important;height:calc(var(--dreame-badge-size) - 10px)!important;max-width:none!important;max-height:none!important;object-fit:contain!important}
  ha-card .device-badge>.hero>.progress-ring{inset:0!important;width:var(--dreame-badge-size)!important;height:var(--dreame-badge-size)!important}
  .tank{border:1px solid var(--divider-color);border-radius:12px;padding:8px 12px;margin-bottom:10px}.tank .row{justify-content:flex-start;padding:4px 0;border:0;gap:8px}.tank ha-icon{--mdc-icon-size:20px;color:var(--secondary-text-color)}.tank-status{font-size:13px;margin:6px 0}.tank small{display:block;font-size:10px}.tank{position:relative}.tank.tank[data-alert=true]{background-image:linear-gradient(color-mix(in srgb,var(--error-color) 16%,transparent),color-mix(in srgb,var(--error-color) 16%,transparent))}.tank[data-alert=true] .tank-status{color:var(--error-color)}
  /* Maintenance: tanks side by side, then one line per part, then alerts; every tile opens its sensor. */
  .mgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.mlist{display:grid;gap:8px}
  .mtile{display:flex;align-items:center;gap:10px;min-width:0;padding:8px 10px;border:1px solid var(--divider-color);border-radius:12px;background:var(--secondary-background-color);margin:0}
  .mtile[data-more]{cursor:pointer}.mtile ha-icon{flex:none;--mdc-icon-size:20px;color:var(--primary-color)}
  .mtile .txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.mtile .top{display:flex;justify-content:space-between;gap:8px;min-width:0;margin:0}
  .mtile .k{min-width:0;font-size:11px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .mtile .v{min-width:0;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .part .top .k{font-size:13px;font-weight:600;color:var(--primary-text-color)}.part .top .v{font-size:12px;font-weight:500;color:var(--secondary-text-color)}
  .part .bar{display:block;height:5px;border-radius:3px;background:var(--divider-color);margin:4px 0 2px;overflow:hidden}.part .bar i{display:block;height:100%;border-radius:3px;background:var(--success-color,var(--primary-color))}
  .part small{display:block;font-size:10px;line-height:1.4;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .part .action{flex:none;min-height:30px;padding:4px 10px;font-size:11px;border-radius:999px}.part .action ha-icon{--mdc-icon-size:16px}
  .mtile{position:relative}.mtile[data-alert=true] .v{color:var(--error-color)}.mtile.mtile[data-alert=true]{background-image:linear-gradient(color-mix(in srgb,var(--error-color) 16%,transparent),color-mix(in srgb,var(--error-color) 16%,transparent))}
  .part[data-maintenance=required]{border-color:var(--warning-color,var(--error-color))}.part[data-maintenance=required] ha-icon,.part[data-maintenance=required] small{color:var(--warning-color,var(--error-color))}.part[data-maintenance=required] .bar i{background:var(--warning-color,var(--error-color))}
  .alert[data-more]{cursor:pointer}
  /* The status under the name, battery, connection and every reading open their sensor. */
  .metric[data-more],.lnk{cursor:pointer}.lnk{border-radius:6px;padding:0 2px;transition:background .15s}.lnk:hover{background:color-mix(in srgb,var(--primary-color) 16%,transparent)}
  /* On/off settings are switches like on the other cards, not check marks. */
  input[type=checkbox]{-webkit-appearance:none;appearance:none;position:relative;flex:none;width:34px;height:20px;min-height:0;margin:0;border-radius:999px;background:var(--secondary-background-color);outline:1px solid var(--divider-color);cursor:pointer;transition:background .2s,outline-color .2s,box-shadow .2s}
  input[type=checkbox]::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:14px;height:14px;border-radius:50%;background:var(--secondary-text-color);transition:inset-inline-start .2s,background .2s}
  input[type=checkbox]:checked{background:var(--primary-color);outline-color:var(--primary-color)}
  input[type=checkbox]:checked::after{inset-inline-start:17px;background:var(--text-primary-color,#fff)}
  input[type=checkbox]:not(:disabled):hover{box-shadow:0 6px 18px rgba(0,0,0,.35),0 0 0 1px color-mix(in srgb,var(--primary-color) 45%,transparent)}
  .fault-notice{display:flex;align-items:center;gap:8px;width:100%;font-size:12px;text-align:start;border-color:var(--error-color);margin:10px 0;color:var(--error-color)}.fault-notice span{flex:1}.fault-notice small{display:block;font-size:10px}.fault-notice ha-icon{--mdc-icon-size:20px}.native-link{padding:0;border:0;background:transparent;min-height:28px;font-size:10px;color:var(--primary-color)}
  .consumable[data-maintenance=required]{border-color:var(--warning-color,var(--error-color))}.consumable[data-maintenance=required] .maintenance-status{color:var(--warning-color,var(--error-color));font-weight:600}.consumable[data-maintenance=required] progress{accent-color:var(--warning-color,var(--error-color))}
  .maintenance-notice{display:flex;gap:8px;align-items:center;width:100%;font-size:12px;text-align:start;margin:10px 0;border-color:var(--warning-color,var(--error-color));color:var(--warning-color,var(--error-color))}.maintenance-notice span{flex:1}.maintenance-notice ha-icon{--mdc-icon-size:20px}
  .metric-online[data-connection=online],.metric-online[data-connection=online] ha-icon{color:var(--success-color,var(--green-color,#43a047));opacity:1}
  .metric-online[data-connection=offline],.metric-online[data-connection=offline] ha-icon{color:var(--error-color,var(--red-color,#db4437));opacity:1}
  .metric-online[data-connection=unknown],.metric-online[data-connection=unknown] ha-icon{color:var(--disabled-text-color,var(--secondary-text-color))}
  /* Optional logo (config: logo): the same header as the JBL card, a 40px logo tile, the model in one line and the activity under it. */
  header.with-logo{gap:12px;min-height:0;margin-top:-2px}header.with-logo .badge{flex:none;width:40px;height:40px;border-radius:var(--card-badge-radius, 10px);overflow:hidden}header.with-logo .badge img{display:block;width:100%;height:100%;object-fit:cover}
  header.with-logo h2{font-size:var(--card-title-size, 1.1rem);font-weight:var(--card-title-weight, 500);margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}header.with-logo .activity{font-size:.85rem;min-height:0;margin-top:2px}header.with-logo .native-link{min-height:22px}
  /* Check boxes take the theme's switch colour (as HA's own toggles), not a fixed state colour. */
  input[type=checkbox]{accent-color:var(--switch-checked-color,var(--primary-color))}
  /* With a logo the device picture sits on the left under the header, the battery and connection beside it. */
  .top{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:12px 0 16px}.device-pic{flex:none;margin-inline-start:32px;margin-top:-10px;display:flex;flex-direction:column;align-items:center;gap:4px}.device-pic>img,.device-pic>svg{display:block;height:120px;width:auto;max-width:96px;object-fit:contain;background:none;border-radius:0}.top .summary{flex:0 1 auto;min-width:0;flex-direction:column;align-items:flex-end;gap:10px;margin:0 0 0 auto}
`;
class DreameDeviceCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._groups = new Set();
    this.shadowRoot.addEventListener("change", (event) => this._change(event));
    this.shadowRoot.addEventListener("focusout", () => queueMicrotask(() => this._render()));
    this.shadowRoot.addEventListener("toggle", (event) => {
      const group = event.target.dataset.group;
      if (!group || this._groups.has(group) === event.target.open) return;
      if (event.target.open) this._groups.add(group); else this._groups.delete(group);
      this._render();
    }, true);
  }
  setConfig(config) { this._config = validateConfig(config); this._render(); }
  set hass(hass) {
    this._hass = hass;
    const scheme = hass?.themes?.darkMode ? "dark" : "light"; // lists open in HA's dark/light mode
    if (this.style && this.style.colorScheme !== scheme) this.style.colorScheme = scheme;
    this._loadRegistry();
    this._render();
  }
  /** The device list and the entity entries of the Dreame integration and of the chosen device (again when it changes). */
  _loadRegistry() {
    const hass = this._hass;
    const key = this._config?.device_id || "";
    if (!hass?.callWS || this._loadingRegistry === key || this._loadedFor === key) return;
    this._loadingRegistry = key;
    quickRegistry(hass, DREAME_DOMAIN, this._config || {})
      .then(([devices, entries]) => { this._devices = devices; this._entries = entries; this._loadedFor = key; this._loadingRegistry = undefined; this._render(); })
      .catch(() => { this._loadingRegistry = undefined; });
  }
  _t(key) { return TEXT[this._config?.language || (this._hass?.language?.startsWith("he") ? "he" : "en")][key] || key; }
  _change(event) {
    const { role, field } = event.target.dataset;
    const value = event.target.value;
    const config = { ...this._config, entities: { ...this._config.entities } };
    if (role) {
      if (value) config.entities[role] = value;
      else delete config.entities[role];
    } else if (field) {
      if (field === "model" && value !== config.model) {
        delete config.device_id; delete config.entity; config.entities = {};
      }
      if (["device_id", "entity"].includes(field) && value !== (config[field] || "")) {
        // Never retain manual entity overrides when the active device changes.
        config.entities = {};
        if (field === "device_id") delete config.entity;
        else delete config.device_id;
      }
      if (field === "height") {
        if (Number(value) > 0) config.height = Math.round(Number(value));
        else delete config.height;
      } else if (value) config[field] = value;
      else delete config[field];
    } else return;
    this._config = validateConfig(config);
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
    this._loadRegistry();
    this._render();
  }
  _picker(role) {
    const selected = this._config.entities?.[role] || "";
    const domain = profileRoles(this._config.model === "auto" ? deviceProfile((this._devices || []).find((d) => d.id === this._config.device_id), this._entries) : this._config.model)[role]?.[0];
    if (!domain) return "";
    // Manual read-only helpers can come from elsewhere. Controls must be
    // bound to the selected Dreame, so exclude other appliances from pickers.
    const restrict = this._config.device_id && ["button", "select", "switch", "number"].includes(domain);
    const dreame = (this._entries || []).some((e) => e.device_id === this._config.device_id && e.platform === DREAME_DOMAIN);
    const matching = restrict ? new Set((this._entries || []).filter((e) => e.device_id === this._config.device_id &&
      (!dreame || e.platform === DREAME_DOMAIN) && !e.disabled_by && !e.hidden_by).map((e) => e.entity_id)) : null;
    const entries = Object.entries(this._hass?.states || {}).filter(([id]) => id.startsWith(`${domain}.`) &&
      (!matching || matching.has(id)));
    if (selected && (!matching || matching.has(selected)) && !entries.some(([id]) => id === selected)) {
      entries.unshift([selected, { attributes: {} }]);
    }
    const options = entries.sort(([a], [b]) => a.localeCompare(b)).map(([id, state]) => `<option value="${escapeHTML(id)}" ${id === selected ? "selected" : ""}>${escapeHTML(state.attributes?.friendly_name ? `${state.attributes.friendly_name} — ${id}` : id)}</option>`).join("");
    return `<label>${escapeHTML(this._t(role))}<select data-role="${role}"><option value="" ${!selected ? "selected" : ""}>${this._t("automatic")}</option>${options}</select></label>`;
  }
  _render() {
    if (!this._config) return;
    // Do not replace a native picker while it is open on mobile.
    if (["INPUT", "SELECT"].includes(this.shadowRoot.activeElement?.tagName)) return;
    const lang = this._config.language || "";
    const profile = this._config.model || "H15";
    const dreame = (this._devices || []).filter((d) => profile === "auto" ? deviceProfile(d, this._entries) : deviceProfile(d, this._entries) === profile);
    // Devices of other integrations that have a vacuum entity; their entities are then chosen below.
    const vacuums = new Set(Object.values(this._hass?.entities || {}).filter((e) => e.device_id && e.entity_id.startsWith("vacuum.")).map((e) => e.device_id));
    const others = profile === "auto" ? [] : (this._devices || []).filter((d) => vacuums.has(d.id) && !dreame.includes(d) && !isDreameDevice(d, this._entries || []));
    const devices = [...dreame, ...others];
    const profilePicker = `<label>${this._t("device_type")}<select data-field="model">${["H15", "H14", "auto"].map((p) => `<option value="${p}" ${p === profile ? "selected" : ""}>${p === "auto" ? this._t("automatic") : p}</option>`).join("")}</select></label><label>${this._t("device")}<select data-field="device_id"><option value="">${this._t("automatic")}</option>${devices.map((d) => `<option value="${escapeHTML(d.id)}" ${d.id === this._config.device_id ? "selected" : ""}>${escapeHTML(d.name_by_user || d.name || d.model)}</option>`).join("")}</select></label><small>${this._t("profile_note")}</small>`;
    const groups = {
      status: ["vacuum", "battery", "work", "online", "charging", "clean_progress", "dry_progress", "clean_count", "runtime", "clean_today", "clean_week", "clean_sessions", "last_clean", "firmware"],
      tanks: ["clean_empty", "clean_empty_error", "dirty_full", "dirty_missing", "dirty_cleaning", "dirty_blocked", "warnings", "errors"],
      maintenance: ["filter", "brush", "filter_worn", "brush_worn", "reset_filter", "reset_brush"],
      operation: Object.keys(ROLES).filter((r) => !["vacuum", "battery", "work", "online", "charging", "clean_progress", "dry_progress", "clean_count", "runtime", "clean_today", "clean_week", "clean_sessions", "last_clean", "firmware", "clean_empty", "clean_empty_error", "dirty_full", "dirty_missing", "dirty_cleaning", "dirty_blocked", "warnings", "errors", "filter", "brush", "filter_worn", "brush_worn", "reset_filter", "reset_brush"].includes(r)),
    };
    const html = `<style>:host{display:block;color:var(--primary-text-color);font:inherit}label{display:grid;gap:6px;font-size:13px;margin:12px 0}input,select{font:inherit;color:inherit;background:var(--secondary-background-color);border:1px solid var(--divider-color);border-radius:8px;padding:10px;box-sizing:border-box;width:100%;min-height:44px}small{display:block;color:var(--secondary-text-color);line-height:1.5}details{border-top:1px solid var(--divider-color);margin-top:14px}summary{padding:14px 0;cursor:pointer}h3{font-size:15px}option{background-color:var(--primary-background-color,#fff);color:var(--primary-text-color,#111)}</style>
      <div dir="${(lang || this._hass?.language || "en").startsWith("he") ? "rtl" : "ltr"}">
      <label>${this._t("editor_title")}<input data-field="title" value="${escapeHTML(this._config.title || "")}"></label>
      <label>${this._t("editor_language")}<select data-field="language"><option value="" ${!lang ? "selected" : ""}>${this._t("automatic")}</option><option value="he" ${lang === "he" ? "selected" : ""}>עברית</option><option value="en" ${lang === "en" ? "selected" : ""}>English</option></select></label>
      <label>${this._t("editor_height")}<input type="number" min="0" step="10" inputmode="numeric" data-field="height" value="${escapeHTML(String(this._config.height || ""))}"></label>
      <label>${this._t("editor_logo")}<input data-field="logo" placeholder="/local/dreame-logo.webp" value="${escapeHTML(this._config.logo || "")}"></label>
      <h3>${this._t("editor_entities")}</h3><small>${this._t("editor_note")}</small>
      ${profilePicker}${Object.entries(groups).map(([group, roles]) => `<details data-group="${group}" ${this._groups.has(group) ? "open" : ""}><summary>${this._t(group)}</summary>${this._groups.has(group) ? roles.map((r) => this._picker(r)).join("") : ""}</details>`).join("")}</div>`;
    if (html === this._html) return;
    this.shadowRoot.innerHTML = html;
    this._html = html;
  }
}
if (!customElements.get("dreame-device-card-editor")) customElements.define("dreame-device-card-editor", DreameDeviceCardEditor);
if (!customElements.get("dreame-device-card")) customElements.define("dreame-device-card", DreameDeviceCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "dreame-device-card")) window.customCards.push({
  type: "dreame-device-card", name: "Dreame device", description: "Operation, device status and maintenance. Work-in-progress H15 mapping.",
});
/* ---- Shared look (hover glow, labels that fit) ---- */
(() => {
  const TAG = 'dreame-device-card';
  // Hover: anything you can tap gets a soft shadow and a ring in the card's own accent; tabs too.
  const CSS = `
    /* The shared design rules of these cards (one template for all of them):
       hover: --card-hover (a glow in the card's colour, a ring and a light fill); keyboard focus: the same ring;
       selected (a chosen tab, mode, option or day): --pick-bg / --pick-fg / --pick-ring, a light tint and ring in the card's colour;
       header: the logo 40px with --card-badge-radius corners, the title --card-title-size / --card-title-weight, the line under it --card-sub-size. */
    /* The logo in the header opens the device's page in Settings. */
    :is(.head, header) .badge { cursor: pointer; transition: box-shadow .2s ease; }
    /* The header logo and the device picture stay tappable but do not light up under the mouse. */
    /* An icon keeps its place while it loads, so the text beside it never gets narrower afterwards. */
    ha-icon:not([hidden]) { min-width: var(--mdc-icon-size, 24px); min-height: var(--mdc-icon-size, 24px); }
    :host { --card-glow: 0 4px 14px color-mix(in srgb, var(--primary-color) 30%, transparent), 0 0 0 1px color-mix(in srgb, var(--primary-color) 45%, transparent); --card-hover: var(--card-glow), inset 0 0 0 999px color-mix(in srgb, var(--primary-text-color) 6%, transparent); --pick-bg: color-mix(in srgb, var(--primary-color) 20%, transparent); --pick-fg: color-mix(in srgb, var(--primary-color) 65%, var(--primary-text-color)); --pick-ring: inset 0 0 0 1px color-mix(in srgb, var(--primary-color) 45%, transparent); --card-title-size: 1.1rem; --card-title-weight: 500; --card-sub-size: .85rem; --card-badge-radius: 10px; }
    :where(button, [role="button"], [role="tab"], select, a[href]) { -webkit-tap-highlight-color: transparent; transition: box-shadow .2s ease, background-color .2s ease, border-color .2s ease; }
    :where(button, [role="button"], [role="tab"], select, a[href]):not(:disabled):not([disabled]):not(:where(.badge, .pic)):hover { box-shadow: var(--card-hover); }
    /* Keyboard focus: the same ring on every card. */
    :where(button, [role="button"], [role="tab"], select, input, summary, a[href]):focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  `;
  let sheet;
  const style = () => {
    if (!sheet && typeof CSSStyleSheet === 'function' && 'replaceSync' in CSSStyleSheet.prototype) {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
    }
    return sheet;
  };
  // Labels that would be cut with "…" shrink instead (down to 75%). Labels of the same kind in the same place
  // (every title in a tile, every value in a wide row, every tab name) share one size, so they never differ,
  // and that size only goes down while the card keeps its width, so changing values don't make it jump.
  const STATE = /^(off|on|link|active|armed|running|ok|warn|danger|more|end|hidden)$/;
  const kind = (el) => {
    const own = [...el.classList].filter((c) => !STATE.test(c)).sort().join('.');
    const box = el.parentElement?.closest('[class]');
    const where = box ? [...box.classList].filter((c) => !STATE.test(c)).sort().join('.') : '';
    // Labels share a size within one section (tab) of a card, not across sections.
    return `${el.closest('[data-section]')?.dataset.section ?? ''}|${el.localName}.${own}<${box?.localName ?? ''}.${where}`;
  };
  // Whether an element is a label that can be cut with "…" is looked up once per element.
  const LABEL = new WeakMap();
  const isLabel = (el) => {
    let v = LABEL.get(el);
    if (v === undefined) { v = getComputedStyle(el).textOverflow === 'ellipsis'; LABEL.set(el, v); }
    return v;
  };
  // s: { sizes, bases, outliers } per card. Only groups that are new or have a label cut are measured again,
  // so a redraw that changes a few values costs one layout, not a few per group.
  const fit = (root, s) => {
    const groups = new Map();
    for (const el of root.querySelectorAll('*')) {
      if (el.style.fontSize && el.dataset.fit === undefined) continue;
      if (!isLabel(el) || !el.clientWidth) continue; // the cached style check first: only labels are measured
      const key = kind(el);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(el);
    }
    // 1) Writes only: a new label in a group that already has its size takes it straight away.
    for (const [key, els] of groups) {
      const size = s.sizes.get(key), base = s.bases.get(key);
      if (size === undefined || base === undefined) continue;
      for (const el of els) if (el.dataset.fit === undefined) { el.style.fontSize = size < base ? `${size}px` : ''; el.dataset.fit = ''; }
    }
    // 2) Reads only: which groups are new, or have a label that is cut now (other than one too long at any size).
    const todo = [...groups].filter(([key, els]) => !s.sizes.has(key)
      || els.some((el) => el.scrollWidth > el.clientWidth && !s.outliers.get(key)?.has(el.textContent)));
    // 3) Only those are fitted again.
    for (const [key, els] of todo) {
      els.forEach((el) => { el.style.fontSize = ''; });
      const base = parseFloat(getComputedStyle(els[0]).fontSize);
      let size = Math.min(s.sizes.get(key) ?? base, base);
      const set = () => els.forEach((el) => { el.style.fontSize = size < base ? `${size}px` : ''; el.dataset.fit = ''; });
      // A label too long to fit even at the smallest size is cut with "…" instead, and doesn't make the others smaller.
      const keep = size;
      size = base * 0.75; set();
      const fitting = els.filter((el) => el.scrollWidth <= el.clientWidth);
      s.outliers.set(key, new Set(els.filter((el) => !fitting.includes(el)).map((el) => el.textContent)));
      size = keep; set();
      while (fitting.some((el) => el.scrollWidth > el.clientWidth) && size > base * 0.75) { size -= 0.5; set(); }
      s.sizes.set(key, size); s.bases.set(key, base);
    }
  };
  // A link to this card (…?card=<tag>, and &entity=<id> when the page has more than one) scrolls to it and
  // makes it glow once; the dashboard's pop-ups use it to jump to a device's own page.
  const focus = (card) => {
    const q = new URLSearchParams(location.search);
    if (q.get('card') !== TAG) return;
    const want = q.get('entity');
    if (want && card._config?.entity !== want) return;
    setTimeout(() => {
      if (!card.isConnected) return;
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Cards above it can still be loading and grow, which pushes this one away: keep it in the middle while the
      // page settles (about 3 seconds), and stop as soon as the user scrolls, taps or types.
      let held = true;
      const release = () => { held = false; };
      for (const ev of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(ev, release, { once: true, passive: true });
      for (const t of [700, 1300, 2000, 3000]) setTimeout(() => {
        if (!held || !card.isConnected) return;
        const r = card.getBoundingClientRect();
        if (Math.abs(r.top + r.height / 2 - innerHeight / 2) > 80) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, t);
      const ring = 'color-mix(in srgb, var(--primary-color) 70%, transparent)';
      card.animate([{ boxShadow: '0 0 0 0 transparent' }, { boxShadow: `0 0 0 3px ${ring}`, offset: 0.25 }, { boxShadow: `0 0 0 3px ${ring}`, offset: 0.7 }, { boxShadow: '0 0 0 0 transparent' }], { duration: 2200, easing: 'ease-out' });
      q.delete('card'); q.delete('entity');
      history.replaceState(history.state, '', `${location.pathname}${q.toString() ? `?${q}` : ''}${location.hash}`);
    }, 450);
  };
  // Tapping the logo in the header opens the device's page in Settings (its integration, entities and logs).
  const deviceOf = (card) => {
    const direct = card._dev?.id ?? card._device?.id;
    if (direct) return direct;
    const entities = (card._hass ?? card.hass)?.entities ?? {};
    const ids = [];
    const take = (v) => { if (typeof v === 'string' && /^[a-z_]+\.[a-z0-9_]+$/.test(v) && !ids.includes(v)) ids.push(v); };
    for (const src of [card._entity, card._config?.entity, card._config, card._c, card._roles, card._map, card._entities]) {
      if (src && typeof src === 'object') Object.values(src).forEach(take); else take(src);
    }
    return ids.map((id) => entities[id]?.device_id).find(Boolean);
  };
  const openDevice = (card, ev) => {
    const badge = ev.composedPath().find((el) => el instanceof Element && el.classList.contains('badge') && el.closest('.head, header'));
    // A card can name its own page (the Raspberry Pi card opens the hardware page); otherwise the device's page.
    const id = badge && !card._logoPath && deviceOf(card);
    const path = badge && (card._logoPath ?? (id ? `/config/devices/device/${id}` : undefined));
    if (!path) return;
    ev.stopPropagation();
    history.pushState(null, '', path);
    window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
  };
  const setup = (card) => {
    const root = card.shadowRoot;
    if (!root || card.__shared) return !!card.__shared;
    card.__shared = true;
    const s = style();
    if (s && !root.adoptedStyleSheets.includes(s)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, s];
    // New text is fitted before the browser draws it, so a label never shows big and then shrinks.
    // A new card width (the dashboard laying itself out while it loads, a turned phone) starts the sizes over
    // straight away, also before the browser draws, and so does the font finishing loading.
    const sizes = { sizes: new Map(), bases: new Map(), outliers: new Map() };
    const later = () => { sizes.sizes.clear(); sizes.bases.clear(); sizes.outliers.clear(); fit(root, sizes); };
    // The second look, a frame later, catches an icon or font that finished loading; it only measures what changed.
    let next = 0;
    card.__sharedObs = [new MutationObserver(() => { fit(root, sizes); cancelAnimationFrame(next); next = requestAnimationFrame(() => fit(root, sizes)); }), new ResizeObserver(later)];
    card.__sharedObs[0].observe(root, { childList: true, subtree: true, characterData: true });
    card.__sharedObs[1].observe(card);
    later();
    document.fonts?.ready?.then(() => { if (card.isConnected) later(); });
    card.__focus = () => focus(card);
    window.addEventListener('location-changed', card.__focus);
    focus(card);
    if (!root.__deviceLink) { root.__deviceLink = true; root.addEventListener('click', (ev) => openDevice(card, ev)); }
    return true;
  };
  const patch = (C) => {
    if (!C || C.prototype.__sharedLook) return;
    C.prototype.__sharedLook = true;
    const connected = C.prototype.connectedCallback;
    const disconnected = C.prototype.disconnectedCallback;
    C.prototype.connectedCallback = function (...args) {
      const result = connected?.apply(this, args);
      if (!setup(this)) requestAnimationFrame(() => setup(this));
      return result;
    };
    C.prototype.disconnectedCallback = function (...args) {
      this.__sharedObs?.forEach((o) => o.disconnect());
      if (this.__focus) window.removeEventListener('location-changed', this.__focus);
      this.__shared = false;
      return disconnected?.apply(this, args);
    };
    // A card whose shadow root is made after it's attached (on the first hass) is picked up here.
    const hassDesc = Object.getOwnPropertyDescriptor(C.prototype, 'hass');
    if (hassDesc?.set) {
      Object.defineProperty(C.prototype, 'hass', {
        ...hassDesc,
        set(value) { hassDesc.set.call(this, value); if (!this.__shared && this.isConnected) setup(this); },
      });
    }
  };
  if (customElements.get(TAG)) patch(customElements.get(TAG));
  else customElements.whenDefined(TAG).then(() => patch(customElements.get(TAG)));
})();
/* ---- end shared look ---- */
