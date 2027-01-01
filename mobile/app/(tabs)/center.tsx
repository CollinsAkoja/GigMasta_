import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Switch,
  Alert,
  ActivityIndicator,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react-native';
import { ScreenShell } from '@/components/ScreenShell';
import { SignalGLogo } from '@/components/SignalGLogo';
import { useAppStore } from '@/store/useAppStore';
import { ABUJA_AREAS, ABUJA_VENUES } from '@/data/seed';
import { isSupabaseConfigured } from '@/lib/supabase';
import { createGigWithVenue, saveAvailabilityDayRemote } from '@/services/api';
import { Venue } from '@/types/models';
import { COLORS } from '@/theme/tokens';

export default function CenterScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 720;
  const { role, sessionUser, calendarDays, cycleCalendarDay, publishGig } = useAppStore();
  const [calendarMonth, setCalendarMonth] = useState(0);
  const [calendarYear, setCalendarYear] = useState(2027);
  const [selectedDate, setSelectedDate] = useState(1);

  // Organiser draft state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [budget, setBudget] = useState('120000');
  const [selectedRoles, setSelectedRoles] = useState<Array<{ name: string; count: number }>>([
    { name: 'Drummer', count: 2 },
    { name: 'Keyboardist', count: 2 },
  ]);
  const [venueName, setVenueName] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [venueArea, setVenueArea] = useState('Wuse II');
  const [gateNote, setGateNote] = useState('');
  const [addressConfirmed, setAddressConfirmed] = useState(false);
  const [formErr, setFormErr] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [showVenueSuggestions, setShowVenueSuggestions] = useState(false);

  const getDateKey = (day: number) =>
    `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const getOffsetDateKey = (day: number, monthOffset: number) => {
    const date = new Date(calendarYear, calendarMonth + monthOffset, day);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };

  const handleToggleDay = (day: number) => {
    const dateKey = getDateKey(day);
    const cur = calendarDays[dateKey] ?? 'available';
    cycleCalendarDay(dateKey);
    if (isSupabaseConfigured && sessionUser && cur !== 'booked') {
      const next = cur === 'available' ? 'selected' : cur === 'selected' ? 'unavailable' : 'available';
      saveAvailabilityDayRemote(sessionUser.id, dateKey, next).catch(() => {});
    }
  };

  if (role === 'musician') {
    const monthName = new Intl.DateTimeFormat('en-NG', { month: 'long', year: 'numeric' }).format(
      new Date(calendarYear, calendarMonth, 1)
    );
    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    const firstWeekday = new Date(calendarYear, calendarMonth, 1).getDay();
    const previousMonthDays = new Date(calendarYear, calendarMonth, 0).getDate();
    const totalCells = 42;
    const calendarCells = Array.from({ length: totalCells }, (_, index) => {
      const dayOffset = index - firstWeekday + 1;
      if (dayOffset < 1) {
        return { day: previousMonthDays + dayOffset, currentMonth: false, monthOffset: -1 };
      }
      if (dayOffset > daysInMonth) {
        return { day: dayOffset - daysInMonth, currentMonth: false, monthOffset: 1 };
      }
      return { day: dayOffset, currentMonth: true, monthOffset: 0 };
    });
    const weekDays = ['S', 'M', 'T', 'W', 'TH', 'F', 'S'];
    const isToday = (day: number) =>
      calendarYear === 2027 && calendarMonth === 0 && day === 1;

    const changeMonth = (offset: number) => {
      const next = new Date(calendarYear, calendarMonth + offset, 1);
      setCalendarYear(next.getFullYear());
      setCalendarMonth(next.getMonth());
      setSelectedDate(1);
    };

    return (
      <SafeAreaView className="flex-1 bg-gm-black" edges={['top']}>
        <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 110, paddingTop: 12 }}>
          <ScreenShell maxWidth={980} style={{ paddingHorizontal: 18, gap: 14 }}>
            <View style={{ width: '100%', maxWidth: isWide ? 420 : 348, alignSelf: 'center' }}>
              <Text className="text-xs font-bold uppercase tracking-widest text-gm-orange">
                MUSICIAN AVAILABILITY
              </Text>
              <Text className="text-2xl font-extrabold text-gm-text mt-1">Set your availability</Text>
              <Text className="text-xs text-gm-muted mt-1">
                Today · Friday, 1 January 2027 · WAT (Lagos)
              </Text>
            </View>

            <View
              className="bg-gm-charcoal"
              style={{
                width: '100%',
                maxWidth: isWide ? 420 : 348,
                alignSelf: 'center',
                paddingHorizontal: 16,
                paddingVertical: 18,
                borderRadius: 18,
              }}
            >
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-base font-extrabold text-gm-text">{monthName}</Text>
                <View className="flex-row gap-2">
                <Pressable
                  onPress={() => changeMonth(-1)}
                  accessibilityLabel="Previous month"
                  className="w-9 h-9 rounded-xl border border-gm-border items-center justify-center"
                >
                  <ChevronLeft size={18} color={COLORS.text} />
                </Pressable>
                <Pressable
                  onPress={() => changeMonth(1)}
                  accessibilityLabel="Next month"
                  className="w-9 h-9 rounded-xl border border-gm-border items-center justify-center"
                >
                  <ChevronRight size={18} color={COLORS.text} />
                </Pressable>
                </View>
              </View>

              <View className="flex-row mb-1">
                {weekDays.map((day, index) => (
                  <Text
                    key={`${day}-${index}`}
                    className="flex-1 text-center font-bold text-gm-muted"
                    style={{ fontSize: 10 }}
                  >
                    {day}
                  </Text>
                ))}
              </View>

              <View className="flex-row flex-wrap">
                {calendarCells.map((cell, index) => {
                  const dateKey = getOffsetDateKey(cell.day, cell.monthOffset);
                  const status = cell.currentMonth ? (calendarDays[dateKey] ?? 'available') : 'available';
                  const isSelected = cell.currentMonth && selectedDate === cell.day;
                  const isCurrentDay = cell.currentMonth && isToday(cell.day);
                  const unbooked = status === 'selected';
                  const booked = status === 'unavailable';
                  const available = status === 'available';
                  return (
                    <View key={`${index}-${cell.day}`} style={{ width: `${100 / 7}%`, height: 40, alignItems: 'center', justifyContent: 'center' }}>
                      <Pressable
                        onPress={() => cell.currentMonth && (setSelectedDate(cell.day), handleToggleDay(cell.day))}
                        disabled={!cell.currentMonth}
                        accessibilityLabel={`${monthName} ${cell.day}, ${status}`}
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 17,
                          borderWidth: isSelected ? 1.5 : 0,
                          borderColor: COLORS.text,
                          backgroundColor: booked
                            ? COLORS.danger
                            : unbooked
                              ? COLORS.orange
                              : available
                                ? COLORS.success
                                : 'transparent',
                          alignItems: 'center',
                          justifyContent: 'center',
                          opacity: cell.currentMonth ? 1 : 0.35,
                        }}
                      >
                        {booked ? (
                          <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                            <SignalGLogo size={18} />
                            <Text
                              style={{
                                color: COLORS.white,
                                fontSize: 5,
                                fontWeight: '800',
                                marginTop: -2,
                              }}
                            >
                              FULL
                            </Text>
                          </View>
                        ) : (
                          <Text
                            style={{
                              color: available || unbooked ? COLORS.white : COLORS.text,
                              fontSize: 13,
                              fontWeight: '700',
                            }}
                          >
                            {cell.day}
                          </Text>
                        )}
                        {isCurrentDay && !isSelected && (
                          <View
                            style={{
                              position: 'absolute',
                              width: 4,
                              height: 4,
                              borderRadius: 2,
                              backgroundColor: COLORS.orange,
                              bottom: 3,
                            }}
                          />
                        )}
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>

            <View
              style={{
                width: '100%',
                maxWidth: isWide ? 420 : 348,
                alignSelf: 'center',
                paddingHorizontal: 4,
              }}
            >
              <Text className="text-sm font-bold text-gm-text">How to set your availability</Text>
              <Text className="text-xs text-gm-muted leading-5 mt-1">
                Tap a date once to mark it unbooked, tap again to mark it fully booked, and tap a third time to return it to available. Green dates are available, orange dates are unbooked, and red dates show the GIGMASTA mark for fully booked days. The outlined date is your selection.
              </Text>
            </View>
          </ScreenShell>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const updateRole = (index: number, patch: Partial<{ name: string; count: number }>) =>
    setSelectedRoles((prev) => prev.map((role, roleIndex) => (roleIndex === index ? { ...role, ...patch } : role)));

  const addRole = () => setSelectedRoles((prev) => [...prev, { name: '', count: 1 }]);

  const removeRole = (index: number) =>
    setSelectedRoles((prev) => (prev.length > 1 ? prev.filter((_, roleIndex) => roleIndex !== index) : prev));

  const applyPreset = (v: Venue) => {
    setVenueName(v.name);
    setVenueAddress(v.address);
    setVenueArea(v.area);
    setGateNote(v.gateInstructions);
    setAddressConfirmed(true);
    setFormErr('');
    setShowVenueSuggestions(false);
  };

  const handleVenueNameChange = (value: string) => {
    setVenueName(value);
    setAddressConfirmed(false);
    const exactMatch = ABUJA_VENUES.find(
      (venue) => venue.name.trim().toLowerCase() === value.trim().toLowerCase()
    );
    if (exactMatch) {
      applyPreset(exactMatch);
      return;
    }
    setShowVenueSuggestions(value.trim().length > 0);
  };

  const venueSuggestions = ABUJA_VENUES.filter((venue) =>
    venue.name.toLowerCase().includes(venueName.trim().toLowerCase())
  ).slice(0, 5);

  const submitGig = async () => {
    setFormErr('');
    if (!venueName.trim() || !venueAddress.trim()) {
      setFormErr('Please enter the venue name and actual street address.');
      return;
    }
    if (!addressConfirmed) {
      setFormErr('Please confirm the venue address & entrance note before publishing.');
      return;
    }
    const invalidRole = selectedRoles.find((role) => !role.name.trim() || role.count < 1);
    if (invalidRole) {
      setFormErr('Enter a role name and a positive number of people for every required position.');
      return;
    }
    if (!category.trim()) {
      setFormErr('Enter the type of event you are organising.');
      return;
    }

    const numericBudget = Number(budget) || 120000;
    const gigTitle = title.trim() || `${category} Live Band Needed`;
    const customVenue: Venue = {
      id: `custom_${Date.now()}`,
      placeId: '',
      name: venueName.trim(),
      address: venueAddress.trim(),
      area: venueArea,
      lat: 9.0765,
      lng: 7.4951,
      gateInstructions: gateNote.trim() || 'Confirm gate details with organiser.',
      pinConfirmed: true,
    };

    let createdId: string | undefined;
    if (isSupabaseConfigured && sessionUser) {
      setPublishing(true);
      try {
        createdId = await createGigWithVenue({
          organiserId: sessionUser.id,
          title: gigTitle,
          category,
          description: 'Published with verified venue address & photo.',
          eventDate: '2027-01-02',
          startTime: '15:00',
          endTime: '21:00',
          budgetNgn: numericBudget,
          roles: selectedRoles.map((role) => role.name.trim()),
          venue: {
            name: customVenue.name,
            address: customVenue.address,
            area: customVenue.area,
            lat: customVenue.lat,
            lng: customVenue.lng,
            gateInstructions: customVenue.gateInstructions,
          },
        });
      } catch (err: any) {
        setPublishing(false);
        const msg = err?.message ?? 'Check connection and retry.';
        setFormErr(msg);
        if (Platform.OS !== 'web') Alert.alert('Could not publish gig', msg);
        return;
      } finally {
        setPublishing(false);
      }
    }

    publishGig({
      id: createdId,
      title: gigTitle,
      category,
      budget: numericBudget,
      customVenue,
      gateInstructions: customVenue.gateInstructions,
      roles: selectedRoles.map((role) => ({ name: role.name.trim(), count: role.count })),
    });
    router.replace('/(tabs)/discover');
  };

  return (
    <SafeAreaView className="flex-1 bg-gm-black" edges={['top']}>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 110, paddingTop: 12 }}>
        <ScreenShell maxWidth={640} style={{ paddingHorizontal: 18, gap: 14 }}>
          <View className="pt-2">
            <Text className="text-xs font-bold text-gm-orange">MULTI-POSITION GIG</Text>
            <Text className="text-xl font-bold text-gm-text">Post a Gig in Abuja</Text>
          </View>

          {Boolean(formErr) && (
            <View className="rounded-xl p-3 bg-gm-danger/15 border border-gm-danger/50">
              <Text className="text-xs text-red-300 font-medium">{formErr}</Text>
            </View>
          )}

          <View className="gap-1">
            <Text className="text-xs text-gm-muted">Gig Title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              accessibilityLabel="Gig title"
              placeholder="e.g. Saturday Wedding Reception Band"
              placeholderTextColor={COLORS.muted}
              className="px-3.5 py-3 rounded-xl bg-gm-charcoal border border-gm-border text-sm text-gm-text"
            />
          </View>

          <View className="gap-1">
            <Text className="text-xs text-gm-muted">Budget Pool (₦)</Text>
            <TextInput
              value={budget}
              onChangeText={setBudget}
              accessibilityLabel="Budget pool in Naira"
              keyboardType="numeric"
              className="px-3.5 py-3 rounded-xl bg-gm-charcoal border border-gm-border text-sm text-gm-text"
            />
          </View>

          <View className="gap-2">
            <Text className="text-xs text-gm-muted">Event Type</Text>
            <TextInput
              value={category}
              onChangeText={setCategory}
              accessibilityLabel="Event type"
              placeholder="e.g. Wedding, Concert, Church Service, Birthday"
              placeholderTextColor={COLORS.muted}
              className="px-3.5 py-3 rounded-xl bg-gm-charcoal border border-gm-border text-sm text-gm-text"
            />
            <Text className="text-[11px] text-gm-muted">You can enter any event type.</Text>
          </View>

          <View className="gap-2">
            <Text className="text-xs text-gm-muted">Musicians &amp; instruments needed</Text>
            {selectedRoles.map((role, index) => (
              <View key={index} className="flex-row items-center gap-2">
                <TextInput
                  value={role.name}
                  onChangeText={(value) => updateRole(index, { name: value })}
                  accessibilityLabel={`Instrument or role ${index + 1}`}
                  placeholder="e.g. Drummer"
                  placeholderTextColor={COLORS.muted}
                  className="flex-1 px-3.5 py-3 rounded-xl bg-gm-charcoal border border-gm-border text-sm text-gm-text"
                />
                <TextInput
                  value={String(role.count)}
                  onChangeText={(value) => {
                    const count = Number(value.replace(/[^0-9]/g, ''));
                    updateRole(index, { count: value === '' ? 0 : count });
                  }}
                  accessibilityLabel={`Number of ${role.name || 'musicians'} needed`}
                  keyboardType="number-pad"
                  placeholder="Qty"
                  placeholderTextColor={COLORS.muted}
                  className="w-20 px-3 py-3 rounded-xl bg-gm-charcoal border border-gm-border text-sm text-gm-text"
                />
                <Pressable
                  onPress={() => removeRole(index)}
                  disabled={selectedRoles.length === 1}
                  className="w-10 h-10 rounded-xl border border-gm-danger/50 items-center justify-center"
                >
                  <Text className="text-sm font-bold text-gm-danger">×</Text>
                </Pressable>
              </View>
            ))}
            <Pressable
              onPress={addRole}
              className="py-3 rounded-xl border border-dashed border-gm-orange items-center"
            >
              <Text className="text-xs font-bold text-gm-orange">+ Add instrument / role</Text>
            </Pressable>
          </View>

          {/* Address + Venue Location Card */}
          <View className="gap-3 rounded-3xl p-4 bg-gm-charcoal border border-gm-border">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <MapPin size={16} color={COLORS.orange} />
                <Text className="text-sm font-bold text-gm-text">Event Venue &amp; Photo</Text>
              </View>
              <Text className="text-xs text-gm-purpleSoft">Location search</Text>
            </View>

            <TextInput
              value={venueName}
              onChangeText={handleVenueNameChange}
              accessibilityLabel="Venue or event centre name"
              placeholder="Enter venue name"
              placeholderTextColor={COLORS.muted}
              className="px-3.5 py-3 rounded-xl bg-gm-surface border border-gm-border text-sm text-gm-text"
            />

            {showVenueSuggestions && venueSuggestions.length > 0 && (
              <View className="rounded-xl border border-gm-border bg-gm-surface overflow-hidden">
                {venueSuggestions.map((venue) => (
                  <Pressable
                    key={venue.id}
                    onPress={() => applyPreset(venue)}
                    className="px-3.5 py-3 border-b border-gm-border"
                  >
                    <Text className="text-sm font-bold text-gm-text">{venue.name}</Text>
                    <Text className="text-xs text-gm-muted mt-0.5">{venue.address}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            <TextInput
              value={venueAddress}
              onChangeText={setVenueAddress}
              accessibilityLabel="Full street address"
              placeholder="Full street address (e.g. Plot 423, CBD, Wuse, Abuja)"
              placeholderTextColor={COLORS.muted}
              multiline
              className="px-3.5 py-3 rounded-xl bg-gm-surface border border-gm-border text-sm text-gm-text min-h-[60px]"
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {ABUJA_AREAS.slice(1, 8).map((area) => (
                <Pressable
                  key={area}
                  onPress={() => setVenueArea(area)}
                  className={`px-3 py-1 rounded-full border ${
                    venueArea === area ? 'bg-gm-purple border-gm-purple' : 'bg-gm-surface border-gm-border'
                  }`}
                >
                  <Text className="text-xs text-gm-text font-medium">{area}</Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Quick Abuja Presets */}
            <View className="gap-1.5">
              <Text className="text-xs text-gm-muted">Or tap a quick Abuja preset:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                {ABUJA_VENUES.slice(0, 3).map((v) => (
                  <Pressable
                    key={v.id}
                    onPress={() => applyPreset(v)}
                    className="px-3 py-1.5 rounded-xl bg-gm-surface border border-gm-border"
                  >
                    <Text className="text-xs font-medium text-gm-purpleSoft">{v.name}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            <TextInput
              value={gateNote}
              onChangeText={setGateNote}
              accessibilityLabel="Gate and entrance instructions"
              placeholder="Landmark / gate note (e.g. Blue gate beside Zenith Bank)"
              placeholderTextColor={COLORS.muted}
              className="px-3 py-2.5 rounded-xl bg-gm-surface border border-gm-border text-xs text-gm-text"
            />
            <View className="flex-row items-center justify-between pt-1">
              <Text className="text-xs text-gm-text flex-1 pr-2">
                I confirm this address &amp; entrance note are accurate
              </Text>
              <Switch
                value={addressConfirmed}
                onValueChange={setAddressConfirmed}
                accessibilityLabel="Confirm venue address"
                trackColor={{ true: COLORS.orange, false: COLORS.border }}
              />
            </View>
          </View>

          <Pressable
            disabled={publishing}
            onPress={submitGig}
            className="py-3.5 rounded-2xl bg-gm-orange items-center flex-row justify-center gap-2"
          >
            {publishing && <ActivityIndicator size="small" color={COLORS.black} />}
            <Text className="text-sm font-bold text-gm-black">Publish Gig to Matching Musicians</Text>
          </Pressable>
        </ScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
