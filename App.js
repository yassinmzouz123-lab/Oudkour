import React, { useState, useEffect, useRef } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StyleSheet,
  Vibration,
  StatusBar,
  Platform,
} from 'react-native';

const INIT = [
  { id: '1', title: 'سبحان الله', target: 33, count: 0, total: 0, today: 0 },
  { id: '2', title: 'الحمد لله', target: 33, count: 0, total: 0, today: 0 },
  { id: '3', title: 'الله أكبر', target: 33, count: 0, total: 0, today: 0 },
  { id: '4', title: 'اللهم صل على محمد', target: 100, count: 0, total: 0, today: 0 },
  { id: '5', title: 'أستغفر الله', target: 100, count: 0, total: 143, today: 0 },
];

const THEMES = {
  green: {
    name: 'أخضر',
    primary: '#138838',
    pillBg: '#1BA147',
    pillActive: '#0B5723',
    accentDark: '#74C69D',
    accentLight: '#138838',
    borderDark: '#40916C',
    borderLight: '#138838',
    circleLight: '#D6EFE0',
    navLight: '#C5E7D1',
  },
  blue: {
    name: 'أزرق',
    primary: '#1565C0',
    pillBg: '#1E88E5',
    pillActive: '#0D47A1',
    accentDark: '#90CAF9',
    accentLight: '#1565C0',
    borderDark: '#42A5F5',
    borderLight: '#1565C0',
    circleLight: '#DCEEFF',
    navLight: '#C7E2FF',
  },
  gold: {
    name: 'ذهبي',
    primary: '#9A6700',
    pillBg: '#B87D00',
    pillActive: '#6E4700',
    accentDark: '#F6C453',
    accentLight: '#9A6700',
    borderDark: '#DDA12A',
    borderLight: '#9A6700',
    circleLight: '#FFF2CC',
    navLight: '#F9E5A6',
  },
  purple: {
    name: 'بنفسجي',
    primary: '#5E35B1',
    pillBg: '#7E57C2',
    pillActive: '#3E2082',
    accentDark: '#CE93D8',
    accentLight: '#5E35B1',
    borderDark: '#AB47BC',
    borderLight: '#5E35B1',
    circleLight: '#F1E3F7',
    navLight: '#E3C9EE',
  },
};

const THEME_KEYS = Object.keys(THEMES);
const STORAGE_KEY = 'oudkour_state_v1';
let memoryFallback = null;

const storage = {
  readState: () => {
    try {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        const val = globalThis.localStorage.getItem(STORAGE_KEY);
        if (val) return val;
      }
    } catch (e) {}
    return memoryFallback;
  },
  writeState: (jsonStr) => {
    memoryFallback = jsonStr;
    try {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        globalThis.localStorage.setItem(STORAGE_KEY, jsonStr);
      }
    } catch (e) {}
  },
};

const playClickSound = (isCycleDone) => {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = isCycleDone ? 780 : 520;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (isCycleDone ? 0.18 : 0.06));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (isCycleDone ? 0.19 : 0.07));
    }
  } catch (e) {}
};

const triggerFeedback = (isCycleDone, vibEnabled, soundEnabled) => {
  if (soundEnabled) {
    playClickSound(isCycleDone);
  }
  if (vibEnabled) {
    try {
      if (isCycleDone) {
        Vibration.vibrate(180);
      } else {
        Vibration.vibrate(20);
      }
    } catch (e) {}
  }
};

export default function App() {
  const [list, setList] = useState(INIT);
  const [idx, setIdx] = useState(0);
  const [dark, setDark] = useState(true);
  const [themeKey, setThemeKey] = useState('green');
  const [menu, setMenu] = useState(false);
  const [vib, setVib] = useState(true);
  const [sound, setSound] = useState(true);
  const [showToday, setShowToday] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const [floatingOpen, setFloatingOpen] = useState(false);
  const [floatingLeft, setFloatingLeft] = useState(true);

  const [autoModal, setAutoModal] = useState(false);
  const [auto, setAuto] = useState(false);
  const [cpsInput, setCpsInput] = useState('1');

  const [showList, setShowList] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState('33');
  const [targetInput, setTargetInput] = useState('33');
  const [cyclesInput, setCyclesInput] = useState('0');

  useEffect(() => {
    try {
      const raw = storage.readState();
      if (raw) {
        const saved = JSON.parse(raw);
        if (Array.isArray(saved.list) && saved.list.length > 0) {
          setList(saved.list);
          const safeIdx =
            typeof saved.idx === 'number' && saved.idx >= 0 && saved.idx < saved.list.length
              ? saved.idx
              : 0;
          setIdx(safeIdx);
        }
        if (typeof saved.dark === 'boolean') setDark(saved.dark);
        if (typeof saved.themeKey === 'string' && THEMES[saved.themeKey]) {
          setThemeKey(saved.themeKey);
        }
        if (typeof saved.vib === 'boolean') setVib(saved.vib);
        if (typeof saved.sound === 'boolean') setSound(saved.sound);
        if (typeof saved.showToday === 'boolean') setShowToday(saved.showToday);
      }
    } catch (e) {
      // Ignore corrupt saved state
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload = JSON.stringify({
        list,
        idx,
        dark,
        themeKey,
        vib,
        sound,
        showToday,
      });
      storage.writeState(payload);
    } catch (e) {
      // Ignore write error
    }
  }, [hydrated, list, idx, dark, themeKey, vib, sound, showToday]);

  const safeCurrentIndex = idx >= 0 && idx < list.length ? idx : 0;
  const cur = list[safeCurrentIndex];
  const cycles = Math.floor(cur.total / Math.max(cur.target, 1));
  const grandTotal = list.reduce((s, x) => s + x.total, 0);

  useEffect(() => {
    setTargetInput(String(cur.target));
    setCyclesInput(String(Math.floor(cur.total / Math.max(cur.target, 1))));
  }, [safeCurrentIndex, cur.id, cur.target, cur.total]);

  const addOneRef = useRef(null);

  const addOne = () => {
    if (menu) {
      setMenu(false);
      return;
    }
    const targetItem = list[safeCurrentIndex];
    const safeTarget = Math.max(targetItem.target, 1);
    const next = targetItem.count + 1;
    const done = next >= safeTarget;

    triggerFeedback(done, vib, sound);

    setList((prev) =>
      prev.map((item, i) => {
        if (i !== safeCurrentIndex) return item;
        return {
          ...item,
          count: done ? 0 : next,
          total: item.total + 1,
          today: item.today + 1,
        };
      })
    );
  };

  addOneRef.current = addOne;

  useEffect(() => {
    if (!auto) return;
    const parsedCps = parseFloat(cpsInput.replace(',', '.'));
    const cps = parsedCps > 0 ? parsedCps : 1;
    const intervalMs = Math.max(Math.round(1000 / cps), 120);

    const timer = setInterval(() => {
      if (addOneRef.current) addOneRef.current();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [auto, cpsInput]);

  const minusOne = () => {
    setList((prev) =>
      prev.map((item, i) => {
        if (i !== safeCurrentIndex || item.total <= 0) return item;
        const safeTarget = Math.max(item.target, 1);
        const nextCount = item.count > 0 ? item.count - 1 : safeTarget - 1;
        return {
          ...item,
          count: nextCount,
          total: Math.max(item.total - 1, 0),
          today: Math.max(item.today - 1, 0),
        };
      })
    );
  };

  const applyTargetChange = (valStr) => {
    setTargetInput(valStr);
    const parsed = parseInt(valStr, 10);
    if (!parsed || parsed <= 0) return;

    setList((prev) =>
      prev.map((item, i) => {
        if (i !== safeCurrentIndex) return item;
        return {
          ...item,
          target: parsed,
          count: item.count >= parsed ? 0 : item.count,
        };
      })
    );
  };

  const applyCyclesChange = (valStr) => {
    setCyclesInput(valStr);
    const parsedCycles = parseInt(valStr, 10);
    if (isNaN(parsedCycles) || parsedCycles < 0) return;

    setList((prev) =>
      prev.map((item, i) => {
        if (i !== safeCurrentIndex) return item;
        const safeTarget = Math.max(item.target, 1);
        const remainder = item.count % safeTarget;
        return {
          ...item,
          total: parsedCycles * safeTarget + remainder,
        };
      })
    );
  };

  const stepCycles = (delta) => {
    const nextCycles = Math.max(cycles + delta, 0);
    applyCyclesChange(String(nextCycles));
  };

  const resetOne = () => {
    setList((prev) =>
      prev.map((item, i) =>
        i === safeCurrentIndex ? { ...item, count: 0, total: 0, today: 0 } : item
      )
    );
    setMenu(false);
  };

  const resetAll = () => {
    setList((prev) => prev.map((item) => ({ ...item, count: 0, total: 0, today: 0 })));
  };

  const addDhikr = () => {
    const title = newTitle.trim();
    const target = parseInt(newTarget, 10) || 33;
    if (!title) return;
    setList((prev) => [
      ...prev,
      { id: String(Date.now()), title, target: Math.max(target, 1), count: 0, total: 0, today: 0 },
    ]);
    setIdx(list.length);
    setNewTitle('');
    setNewTarget('33');
    setShowList(false);
  };

  const cycleColorTheme = () => {
    const nextIdx = (THEME_KEYS.indexOf(themeKey) + 1) % THEME_KEYS.length;
    setThemeKey(THEME_KEYS[nextIdx]);
  };

  const theme = THEMES[themeKey];
  const activeAccent = dark ? theme.accentDark : theme.accentLight;
  const parsedCpsPreview = parseFloat(cpsInput.replace(',', '.'));
  const effectiveCps = parsedCpsPreview > 0 ? parsedCpsPreview : 1;

  return (
    <SafeAreaView style={[st.wrap, { backgroundColor: dark ? '#141B17' : '#F3F7F5' }]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primary} />

      <View style={[st.topBar, { backgroundColor: theme.primary }]}>
        <TouchableOpacity
          onPress={() => {
            setMenu(false);
            setAutoModal(false);
            setShowList((s) => !s);
          }}
          style={st.pad8}
        >
          <Text style={st.topTxt}>{showList ? '✕' : '←'}</Text>
        </TouchableOpacity>

        <View style={[st.topGroup, { backgroundColor: theme.pillBg }]}>
          <TouchableOpacity
            onPress={() => {
              setMenu(false);
              setFloatingOpen((f) => !f);
            }}
            style={[st.pill, floatingOpen && { backgroundColor: theme.pillActive }]}
          >
            <Text style={st.pillTxt}>◎</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={cycleColorTheme} style={st.pill}>
            <Text style={st.pillTxt}>🎨</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setMenu(false);
              setAutoModal((m) => !m);
            }}
            style={[st.pill, auto && { backgroundColor: theme.pillActive }]}
          >
            <Text style={st.pillTxt}>{auto ? 'II' : '▶'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setDark((d) => !d)} style={st.pill}>
            <Text style={st.pillTxt}>{dark ? '☽' : '☀'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={minusOne} style={st.pill}>
            <Text style={st.pillTxt}>—</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setMenu((m) => !m)} style={st.pill}>
            <Text style={st.pillTxt}>⋮</Text>
          </TouchableOpacity>
        </View>
      </View>

      {menu && (
        <View style={st.menu}>
          <TouchableOpacity
            style={st.menuItem}
            onPress={() => {
              setMenu(false);
              setFloatingOpen((f) => !f);
            }}
          >
            <Text style={st.menuTxt}>
              العداد العائم: {floatingOpen ? 'مفتوح ✓' : 'مغلق'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={st.menuItem}
            onPress={() => {
              setMenu(false);
              setAutoModal(true);
            }}
          >
            <Text style={st.menuTxt}>عد بدون لمس ({effectiveCps}/ث)</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={st.menuItem}
            onPress={() => {
              cycleColorTheme();
              setMenu(false);
            }}
          >
            <Text style={st.menuTxt}>اللون: {theme.name}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={st.menuItem} onPress={resetOne}>
            <Text style={st.menuTxt}>تصفير الذكر الحالي</Text>
          </TouchableOpacity>
          <TouchableOpacity style={st.menuItem} onPress={() => setVib((v) => !v)}>
            <Text style={st.menuTxt}>الاهتزاز {vib ? '☑' : '☐'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={st.menuItem} onPress={() => setSound((s) => !s)}>
            <Text style={st.menuTxt}>الصوت {sound ? '☑' : '☐'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[st.menuItem, { borderBottomWidth: 0 }]}
            onPress={() => setShowToday((t) => !t)}
          >
            <Text style={st.menuTxt}>عدد اليوم {showToday ? '☑' : '☐'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {floatingOpen && (
        <View
          style={[
            st.floatBox,
            floatingLeft ? { left: 14 } : { right: 14 },
            {
              backgroundColor: dark ? '#16201A' : '#FFFFFF',
              borderColor: activeAccent,
            },
          ]}
        >
          <View style={st.floatTop}>
            <Text style={[st.floatTitle, { color: activeAccent }]} numberOfLines={1}>
              {cur.title}
            </Text>
            <View style={st.floatMiniActions}>
              <TouchableOpacity
                onPress={() => setFloatingLeft((l) => !l)}
                style={st.floatTinyBtn}
              >
                <Text style={st.floatTinyTxt}>⇄</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setFloatingOpen(false)}
                style={st.floatTinyBtn}
              >
                <Text style={st.floatTinyTxt}>✕</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[st.floatTapArea, { backgroundColor: theme.primary }]}
            onPress={addOne}
            activeOpacity={0.8}
          >
            <Text style={st.floatCount}>{cur.count}</Text>
            <Text style={st.floatSub}>
              الكلي: {cur.total} | هدف: {cur.target}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {autoModal && (
        <View style={st.popupBackdrop}>
          <View
            style={[
              st.popupCard,
              {
                backgroundColor: dark ? '#1B241F' : '#FFFFFF',
                borderColor: activeAccent,
              },
            ]}
          >
            <Text style={[st.popupTitle, { color: dark ? '#FFF' : '#14211A' }]}>
              التسبيح بدون لمس
            </Text>
            <Text style={[st.smallLbl, { color: dark ? '#B8C9BF' : '#4A5D52' }]}>
              كم عدة في الثانية الواحدة؟
            </Text>
            <TextInput
              style={[
                st.smallInput,
                {
                  backgroundColor: dark ? '#121815' : '#F3F7F5',
                  color: dark ? '#FFF' : '#14211A',
                  borderColor: dark ? '#2F4237' : '#D0DDD6',
                },
              ]}
              keyboardType="decimal-pad"
              value={cpsInput}
              onChangeText={setCpsInput}
              placeholder="1"
              placeholderTextColor="#7F968A"
            />
            <View style={st.rowGap}>
              <TouchableOpacity
                style={[st.greenBtn, { backgroundColor: auto ? '#C62828' : theme.primary }]}
                onPress={() => setAuto((a) => !a)}
              >
                <Text style={st.btnTxt}>
                  {auto ? 'إيقاف II' : `تشغيل ▶ (${effectiveCps}/ث)`}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={st.grayBtn}
                onPress={() => setAutoModal(false)}
              >
                <Text style={st.btnTxt}>إغلاق</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {showList ? (
        <ScrollView contentContainerStyle={st.listWrap}>
          <Text style={[st.listHead, { color: activeAccent }]}>
            تحديد الذكر — المجموع الكلي: {grandTotal}
          </Text>

          {list.map((item, i) => (
            <TouchableOpacity
              key={item.id}
              style={[
                st.card,
                {
                  backgroundColor: dark ? '#1B241F' : '#FFFFFF',
                  borderColor: i === safeCurrentIndex ? activeAccent : dark ? '#28382F' : '#DCE5E0',
                },
              ]}
              onPress={() => {
                setIdx(i);
                setShowList(false);
              }}
            >
              <Text style={[st.cardTitle, { color: dark ? '#FFF' : '#14211A' }]}>
                {item.title} {i === safeCurrentIndex ? '✓' : ''}
              </Text>
              <Text style={[st.cardMeta, { color: activeAccent }]}>
                الكلي: {item.total} | الهدف: {item.target} | دورات: {Math.floor(item.total / Math.max(item.target, 1))}
              </Text>
            </TouchableOpacity>
          ))}

          <View
            style={[
              st.sectionBox,
              {
                backgroundColor: dark ? '#1B241F' : '#FFFFFF',
                borderColor: dark ? '#28382F' : '#DCE5E0',
              },
            ]}
          >
            <Text style={[st.sectionLabel, { color: activeAccent }]}>
              التحكم في عدد الدورات ({cur.title})
            </Text>
            <View style={st.ctrlRow}>
              <TouchableOpacity
                style={[st.miniBtn, { backgroundColor: theme.primary }]}
                onPress={() => stepCycles(-1)}
              >
                <Text style={st.miniBtnTxt}>-</Text>
              </TouchableOpacity>

              <TextInput
                style={[
                  st.numBox,
                  {
                    backgroundColor: dark ? '#121815' : '#F3F7F5',
                    color: dark ? '#FFF' : '#14211A',
                    borderColor: activeAccent,
                  },
                ]}
                keyboardType="numeric"
                value={cyclesInput}
                onChangeText={applyCyclesChange}
                placeholder="0"
                placeholderTextColor="#7F968A"
              />

              <TouchableOpacity
                style={[st.miniBtn, { backgroundColor: theme.primary }]}
                onPress={() => stepCycles(1)}
              >
                <Text style={st.miniBtnTxt}>+</Text>
              </TouchableOpacity>
            </View>

            <Text style={[st.smallLbl, { color: dark ? '#B8C9BF' : '#4A5D52' }]}>
              عدد العدات في الدورة الواحدة (الهدف)
            </Text>
            <TextInput
              style={[
                st.smallInput,
                {
                  backgroundColor: dark ? '#121815' : '#F3F7F5',
                  color: dark ? '#FFF' : '#14211A',
                  borderColor: dark ? '#2F4237' : '#D0DDD6',
                },
              ]}
              keyboardType="numeric"
              value={targetInput}
              onChangeText={applyTargetChange}
              placeholder="33"
              placeholderTextColor="#7F968A"
            />
          </View>

          <Text style={[st.sectionLabel, { color: activeAccent, marginTop: 12 }]}>
            إضافة ذكر جديد
          </Text>
          <TextInput
            style={[
              st.input,
              {
                backgroundColor: dark ? '#1B241F' : '#FFFFFF',
                color: dark ? '#FFF' : '#14211A',
                borderColor: dark ? '#2C3D34' : '#DCE5E0',
              },
            ]}
            placeholder="اكتب الذكر..."
            placeholderTextColor="#88A394"
            value={newTitle}
            onChangeText={setNewTitle}
          />
          <TextInput
            style={[
              st.input,
              {
                backgroundColor: dark ? '#1B241F' : '#FFFFFF',
                color: dark ? '#FFF' : '#14211A',
                borderColor: dark ? '#2C3D34' : '#DCE5E0',
              },
            ]}
            placeholder="عدد الهدف في الدورة (مثلاً 33 أو 100)"
            placeholderTextColor="#88A394"
            keyboardType="numeric"
            value={newTarget}
            onChangeText={setNewTarget}
          />

          <View style={st.rowGap}>
            <TouchableOpacity
              style={[st.greenBtn, { backgroundColor: theme.primary }]}
              onPress={addDhikr}
            >
              <Text style={st.btnTxt}>+ إضافة</Text>
            </TouchableOpacity>
            <TouchableOpacity style={st.redBtn} onPress={resetAll}>
              <Text style={st.btnTxt}>تصفير الكل</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : (
        <>
          <TouchableOpacity style={st.body} onPress={addOne} activeOpacity={0.92}>
            <Text style={[st.title, { color: dark ? '#FFF' : '#14211A' }]}>{cur.title}</Text>

            <View style={st.stats}>
              <View style={st.center}>
                <Text style={[st.lbl, { color: dark ? '#B8C9BF' : '#4A5D52' }]}>العدد الكلي</Text>
                <Text style={[st.val, { color: activeAccent }]}>{cur.total}</Text>
              </View>
              <View style={st.center}>
                <Text style={[st.lbl, { color: dark ? '#B8C9BF' : '#4A5D52' }]}>عدد الدورات</Text>
                <Text style={[st.val, { color: activeAccent }]}>{cycles}</Text>
              </View>
            </View>

            {showToday && (
              <Text style={[st.today, { color: activeAccent }]}>عدد اليوم: {cur.today}</Text>
            )}

            <View
              style={[
                st.circle,
                {
                  backgroundColor: dark ? '#0F1512' : theme.circleLight,
                  borderColor: dark ? theme.borderDark : theme.borderLight,
                },
              ]}
            >
              <Text style={[st.bigNum, { color: dark ? '#FFF' : '#14211A' }]}>{cur.count}</Text>
              <Text style={[st.targetSub, { color: activeAccent }]}>الهدف: {cur.target}</Text>
            </View>

            <Text style={[st.hint, { color: dark ? '#7A9687' : '#586E62' }]}>
              {auto
                ? `التسبيح بدون لمس شغال (${effectiveCps}/ث)`
                : 'اضغط في أي مكان على الشاشة للتسبيح'}
            </Text>
          </TouchableOpacity>

          <View style={st.navRow}>
            {safeCurrentIndex > 0 ? (
              <TouchableOpacity
                style={[st.navBtn, { backgroundColor: dark ? '#222C26' : theme.navLight }]}
                onPress={() => setIdx((i) => i - 1)}
              >
                <Text style={[st.navTxt, { color: dark ? '#E8F5EE' : '#14211A' }]}>السابق</Text>
              </TouchableOpacity>
            ) : (
              <View style={st.flex1} />
            )}

            {safeCurrentIndex < list.length - 1 ? (
              <TouchableOpacity
                style={[st.navBtn, { backgroundColor: dark ? '#222C26' : theme.navLight }]}
                onPress={() => setIdx((i) => i + 1)}
              >
                <Text style={[st.navTxt, { color: dark ? '#E8F5EE' : '#14211A' }]}>التالي</Text>
              </TouchableOpacity>
            ) : (
              <View style={st.flex1} />
            )}
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1 },
  flex1: { flex: 1 },
  center: { alignItems: 'center' },
  pad8: { padding: 8 },
  topBar: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topTxt: { color: '#FFF', fontSize: 22, fontWeight: 'bold' },
  topGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 6,
    paddingVertical: 3,
    gap: 4,
  },
  pill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 14 },
  pillTxt: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  menu: {
    position: 'absolute',
    top: 52,
    right: 12,
    backgroundColor: '#F3EDF7',
    borderRadius: 10,
    zIndex: 40,
    minWidth: 200,
    elevation: 6,
  },
  menuItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2D9E8',
  },
  menuTxt: { color: '#1E1B24', fontSize: 15, textAlign: 'right' },
  floatBox: {
    position: 'absolute',
    top: 64,
    width: 175,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 8,
    zIndex: 50,
    elevation: 10,
    gap: 6,
  },
  floatTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  floatTitle: { fontSize: 13, fontWeight: 'bold', flex: 1, textAlign: 'right' },
  floatMiniActions: { flexDirection: 'row', gap: 4 },
  floatTinyBtn: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  floatTinyTxt: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
  floatTapArea: {
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  floatCount: { color: '#FFF', fontSize: 28, fontWeight: 'bold' },
  floatSub: { color: '#E8F5EE', fontSize: 11, marginTop: 2 },
  popupBackdrop: {
    position: 'absolute',
    top: 56,
    left: 14,
    right: 14,
    zIndex: 45,
    elevation: 8,
  },
  popupCard: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
    gap: 10,
  },
  popupTitle: { fontSize: 16, fontWeight: 'bold', textAlign: 'right' },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  title: { fontSize: 30, fontWeight: 'bold', textAlign: 'center' },
  stats: { flexDirection: 'row', justifyContent: 'space-around', width: '100%' },
  lbl: { fontSize: 15, marginBottom: 4 },
  val: { fontSize: 22, fontWeight: 'bold' },
  today: { fontSize: 14, fontWeight: 'bold' },
  circle: {
    width: 195,
    height: 195,
    borderRadius: 97.5,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigNum: { fontSize: 60, fontWeight: 'bold' },
  targetSub: { fontSize: 14, marginTop: 4 },
  hint: { fontSize: 12, textAlign: 'center' },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 14,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  navBtn: { flex: 1, paddingVertical: 12, borderRadius: 24, alignItems: 'center' },
  navTxt: { fontSize: 16, fontWeight: 'bold' },
  listWrap: { padding: 16, paddingBottom: 32 },
  listHead: { fontSize: 17, fontWeight: 'bold', textAlign: 'right', marginBottom: 12 },
  sectionBox: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 6,
    gap: 10,
  },
  sectionLabel: { fontSize: 14, fontWeight: 'bold', textAlign: 'right' },
  ctrlRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  miniBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniBtnTxt: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  numBox: {
    width: 90,
    height: 42,
    borderRadius: 10,
    borderWidth: 1.5,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
    paddingHorizontal: 8,
  },
  smallLbl: { fontSize: 12, textAlign: 'right' },
  smallInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 15,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  card: { padding: 14, borderRadius: 12, marginBottom: 10, borderWidth: 1 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'right' },
  cardMeta: { fontSize: 13, textAlign: 'right', marginTop: 4 },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    textAlign: 'right',
    marginTop: 8,
  },
  rowGap: { flexDirection: 'row', gap: 10, marginTop: 12 },
  greenBtn: { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  redBtn: {
    backgroundColor: '#C62828',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  grayBtn: {
    backgroundColor: '#37473F',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnTxt: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
});
