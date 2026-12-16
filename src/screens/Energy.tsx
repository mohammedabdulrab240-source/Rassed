import React, { useEffect, useState } from 'react';
import {
  QUICK_DEVICE_CHIPS,
  ROOMS_DATA,
  RoomUsage,
  TARIFFS,
  THIS_MONTH_SUMMARY,
} from '../data/mockData';
import { STRINGS, formatNum, pick } from '../i18n/strings';
import { useApp } from '../store/AppStore';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';
import { ScreenHeader } from '../components/ScreenHeader';

export const EnergyScreen: React.FC = () => {
  const {
    state,
    currentEntry,
    showToast,
    toggleAc24,
    toggleTechBooked,
    addDevice,
    removeDevice,
  } = useApp();
  const lang = state.lang;

  const [fixOpen, setFixOpen] = useState(false);
  const [openRoomId, setOpenRoomId] = useState<RoomUsage['id']>(
    currentEntry.params?.openRoom ?? 'kids'
  );
  const [addingRoomId, setAddingRoomId] = useState<RoomUsage['id'] | null>(null);
  const [selectedChip, setSelectedChip] = useState<string | null>(null);
  const [deviceName, setDeviceName] = useState('');
  const [wattsStr, setWattsStr] = useState('');
  const [hoursStr, setHoursStr] = useState('');

  useEffect(() => {
    if (currentEntry.params?.openRoom) {
      setOpenRoomId(currentEntry.params.openRoom);
    }
  }, [currentEntry.params?.openRoom]);

  const resetForm = () => {
    setSelectedChip(null);
    setDeviceName('');
    setWattsStr('');
    setHoursStr('');
  };

  const openAddForm = (roomId: RoomUsage['id']) => {
    resetForm();
    setAddingRoomId(roomId);
  };

  const handleToggleAc = () => {
    const next = !state.acSet24;
    toggleAc24();
    showToast(pick(next ? STRINGS.energy.toastAc24 : STRINGS.energy.toastAc21, lang));
  };

  const handleToggleTech = () => {
    const next = !state.techBooked;
    toggleTechBooked();
    showToast(pick(next ? STRINGS.energy.toastTechBook : STRINGS.energy.toastTechCancel, lang));
  };

  const wattsNum = parseFloat(wattsStr);
  const hoursNum = parseFloat(hoursStr);
  const previewValid =
    !Number.isNaN(wattsNum) &&
    wattsNum > 0 &&
    !Number.isNaN(hoursNum) &&
    hoursNum > 0 &&
    hoursNum <= 24;
  const previewKwh = previewValid ? Math.round((wattsNum * hoursNum * 30) / 1000) : 0;
  const previewAed = previewValid ? Math.round(previewKwh * TARIFFS.electricityAedPerKwh) : 0;

  const handleAddSubmit = (e: React.FormEvent, room: RoomUsage) => {
    e.preventDefault();
    const trimmedName = deviceName.trim();
    if (!trimmedName) {
      showToast(pick(STRINGS.energy.errName, lang));
      return;
    }
    if (Number.isNaN(wattsNum) || wattsNum <= 0) {
      showToast(pick(STRINGS.energy.errWatts, lang));
      return;
    }
    if (Number.isNaN(hoursNum) || hoursNum <= 0 || hoursNum > 24) {
      showToast(pick(STRINGS.energy.errHours, lang));
      return;
    }
    const kwh = Math.round((wattsNum * hoursNum * 30) / 1000);
    addDevice(room.id, {
      id: `dev-${Date.now()}`,
      name: trimmedName,
      watts: wattsNum,
      hours: hoursNum,
      kwh,
    });
    const roomName = pick(room.name, lang);
    const msg =
      lang === 'ar'
        ? `تمت إضافة ${trimmedName} في ${roomName} · ${formatNum(kwh)} kWh بالشهر`
        : `Added ${trimmedName} in ${roomName} · ${formatNum(kwh)} kWh/month`;
    showToast(msg);
    setAddingRoomId(null);
    resetForm();
  };

  return (
    <div className="pb-6">
      <ScreenHeader
        title={pick(STRINGS.energy.title, lang)}
        subtitle={pick(STRINGS.energy.subtitle, lang)}
      />

      <div className="px-4 md:px-6 flex flex-col gap-3 md:gap-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-4 items-start">
        {/* Spent so far card */}
        <Card className="lg:col-span-5 p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[12px] text-[#5B6763] font-medium">
              {pick(STRINGS.energy.spentSoFar, lang)}
            </p>
            <div className="text-[26px] font-bold text-[#17211F] tabular-nums leading-tight mt-0.5">
              {formatNum(THIS_MONTH_SUMMARY.electricityAed)} {pick(STRINGS.common.aed, lang)}
            </div>
            <p className="text-[12px] text-[#5B6763] tabular-nums mt-1">
              <span dir="ltr" className="inline-block">
                {formatNum(THIS_MONTH_SUMMARY.electricityKwh)} kWh
              </span>{' '}
              · {pick(STRINGS.home.expectedPrefix, lang)}
              {formatNum(THIS_MONTH_SUMMARY.electricityExpectedAed)} {pick(STRINGS.common.aed, lang)}
            </p>
          </div>
          <div className="text-end shrink-0">
            <p className="text-[11px] text-[#5B6763]">{pick(STRINGS.energy.vsLastMonth, lang)}</p>
            <div className="text-[18px] font-bold text-[#B42318] tabular-nums mt-0.5">+12%</div>
          </div>
        </Card>

        {/* Kids AC warning card */}
        <div className="lg:col-span-7 rounded-[16px] bg-[#FFFAEB] border border-[#FEDF89] p-4 flex flex-col gap-2.5">
          <div className="flex items-center gap-2">
            <Badge tone="warning">{pick(STRINGS.energy.headsUp, lang)}</Badge>
          </div>
          <h2 className="text-[15px] font-bold text-[#17211F]">
            {pick(STRINGS.energy.kidsWarningTitle, lang)}
          </h2>
          <p className="text-[13px] text-[#33403C] leading-relaxed">
            {pick(STRINGS.energy.kidsWarningText, lang)}
          </p>
          <button
            type="button"
            onClick={() => setFixOpen((v) => !v)}
            aria-expanded={fixOpen}
            className="h-[44px] w-full rounded-[12px] bg-[#7A2E0E] hover:bg-[#5E230A] text-white text-[14px] font-bold transition-colors cursor-pointer"
          >
            {pick(fixOpen ? STRINGS.energy.hideFix : STRINGS.energy.seeFix, lang)}
          </button>

          {fixOpen && (
            <div className="mt-1 bg-white rounded-[14px] border border-[#FEDF89] p-3.5 flex flex-col gap-3">
              <h3 className="text-[14px] font-bold text-[#17211F]">
                {pick(STRINGS.energy.fixTitle, lang)}
              </h3>
              <ol className="flex flex-col gap-2">
                {[STRINGS.energy.step1, STRINGS.energy.step2, STRINGS.energy.step3].map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[13px] text-[#33403C]">
                    <span className="w-6 h-6 rounded-full bg-[#0F6E64] text-white text-[12px] font-bold flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span className="pt-0.5 leading-snug">{pick(step, lang)}</span>
                  </li>
                ))}
              </ol>

              <div className="rounded-[10px] bg-[#ECFDF3] border border-[#ABEFC6] px-3 py-2 flex items-center justify-between text-[12px]">
                <span className="font-bold text-[#085D3A]">
                  {pick(STRINGS.energy.expectedSaving, lang)}
                </span>
                <span className="font-bold text-[#085D3A] tabular-nums">
                  {pick(STRINGS.energy.savingAmount, lang)}
                </span>
              </div>

              {state.acSet24 && (
                <p className="text-[13px] font-bold text-[#085D3A]">
                  {pick(STRINGS.energy.acIs24, lang)}
                </p>
              )}

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleToggleAc}
                  className={`h-[44px] w-full rounded-[12px] text-[14px] font-bold transition-colors cursor-pointer ${
                    state.acSet24
                      ? 'bg-white border border-[#0F6E64] text-[#0F6E64] hover:bg-[#EEF6F5]'
                      : 'bg-[#0F6E64] hover:bg-[#0B5249] text-white'
                  }`}
                >
                  {pick(state.acSet24 ? STRINGS.energy.setAc21 : STRINGS.energy.setAc24, lang)}
                </button>

                <button
                  type="button"
                  onClick={handleToggleTech}
                  className="h-[44px] w-full rounded-[12px] bg-white border border-[#D0D7D4] hover:bg-[#F5F6F4] text-[#17211F] text-[14px] font-bold transition-colors cursor-pointer"
                >
                  {pick(state.techBooked ? STRINGS.energy.cancelTech : STRINGS.energy.bookTech, lang)}
                </button>
              </div>
            </div>
          )}
        </div>
        </div>

        {/* Section header */}
        <div className="flex items-baseline justify-between mt-1">
          <h2 className="text-[15px] font-bold text-[#17211F]">
            {pick(STRINGS.energy.usageByRoom, lang)}
          </h2>
          <span className="text-[12px] text-[#5B6763]">{pick(STRINGS.energy.kwhAed, lang)}</span>
        </div>

        {/* Room accordions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-3 items-start">
          {ROOMS_DATA.map((room) => {
            const isOpen = openRoomId === room.id;
            const added = state.addedDevices[room.id] ?? [];
            const roomKwh =
              room.devices.reduce((acc, d) => acc + d.kwh, 0) +
              added.reduce((acc, d) => acc + d.kwh, 0);
            const roomAed = Math.round(roomKwh * TARIFFS.electricityAedPerKwh);
            const barWidthPct = Math.min(100, Math.round((roomKwh / 280) * 100));

            return (
              <div
                key={room.id}
                className={`bg-white rounded-[16px] shadow-[0_1px_2px_rgba(23,33,31,0.06)] border overflow-hidden ${
                  room.flagged ? 'border-[#FECDCA]' : 'border-[#E3E8E6]/70'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenRoomId(isOpen ? ('' as RoomUsage['id']) : room.id)}
                  className="w-full p-4 flex flex-col gap-2.5 text-start cursor-pointer hover:bg-[#F5F6F4]/50 transition-colors"
                >
                  <div className="w-full flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[15px] font-bold text-[#17211F] truncate">
                        {pick(room.name, lang)}
                      </span>
                      {room.flag && (
                        <span className="text-[11px] font-bold text-[#D92D20] bg-[#FEF3F2] px-1.5 py-0.5 rounded-[6px] tabular-nums">
                          {pick(room.flag, lang)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[13px] font-bold text-[#17211F] tabular-nums">
                        {formatNum(roomKwh)} · {formatNum(roomAed)} {pick(STRINGS.common.aedShort, lang)}
                      </span>
                      <Icon
                        name="chevron-down"
                        size={18}
                        className={`text-[#5B6763] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </div>
                  <div className="w-full h-[6px] rounded-full bg-[#EEF1F0] overflow-hidden">
                    <div
                      style={{ width: `${barWidthPct}%` }}
                      className={`h-full rounded-full ${
                        room.flagged ? 'bg-[#D92D20]' : 'bg-[#B54708]'
                      }`}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-1 border-t border-[#E3E8E6]/60 flex flex-col gap-2.5">
                    <div className="divide-y divide-[#E3E8E6]/60">
                      {room.devices.map((dev) => {
                        const devAed = Math.round(dev.kwh * TARIFFS.electricityAedPerKwh);
                        return (
                          <div
                            key={dev.id}
                            className="py-2.5 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div
                                className={`text-[14px] font-semibold ${
                                  dev.highlight ? 'text-[#D92D20]' : 'text-[#17211F]'
                                }`}
                              >
                                {pick(dev.name, lang)}
                              </div>
                              <div className="text-[12px] text-[#5B6763]">
                                {pick(dev.note, lang)}
                              </div>
                            </div>
                            <div className="text-[13px] font-bold text-[#17211F] tabular-nums shrink-0">
                              <span dir="ltr" className="inline-block">
                                {formatNum(dev.kwh)} kWh
                              </span>{' '}
                              · {formatNum(devAed)} {pick(STRINGS.common.aedShort, lang)}
                            </div>
                          </div>
                        );
                      })}

                      {added.map((dev) => {
                        const devAed = Math.round(dev.kwh * TARIFFS.electricityAedPerKwh);
                        const noteText =
                          lang === 'ar'
                            ? `${formatNum(dev.watts)} واط · ${dev.hours}`
                            : `${formatNum(dev.watts)} W · ${dev.hours} h/day`;
                        return (
                          <div
                            key={dev.id}
                            className="py-2.5 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="text-[14px] font-semibold text-[#17211F] truncate">
                                {dev.name}
                              </div>
                              <div className="text-[12px] text-[#5B6763]">{noteText}</div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[13px] font-bold text-[#17211F] tabular-nums">
                                <span dir="ltr" className="inline-block">
                                  {formatNum(dev.kwh)} kWh
                                </span>{' '}
                                · {formatNum(devAed)} {pick(STRINGS.common.aedShort, lang)}
                              </span>
                              <button
                                type="button"
                                aria-label={
                                  lang === 'ar' ? `احذف ${dev.name}` : `Remove ${dev.name}`
                                }
                                onClick={() => {
                                  removeDevice(room.id, dev.id);
                                  showToast(
                                    lang === 'ar'
                                      ? `تم حذف ${dev.name} من ${pick(room.name, lang)}`
                                      : `Removed ${dev.name} from ${pick(room.name, lang)}`
                                  );
                                }}
                                className="w-[32px] h-[32px] rounded-full bg-[#F5F6F4] hover:bg-[#FEF3F2] text-[#5B6763] hover:text-[#D92D20] flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <Icon name="x" size={15} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {addingRoomId === room.id ? (
                      <form
                        onSubmit={(e) => handleAddSubmit(e, room)}
                        className="bg-[#F5F6F4] rounded-[14px] p-3.5 flex flex-col gap-3"
                      >
                        <div className="text-[13px] font-bold text-[#17211F]">
                          {pick(STRINGS.energy.addDeviceIn, lang)} {pick(room.name, lang)}
                        </div>

                        {/* Quick chips */}
                        <div className="flex flex-wrap gap-1.5">
                          {QUICK_DEVICE_CHIPS.map((chip) => {
                            const active = selectedChip === chip.id;
                            return (
                              <button
                                key={chip.id}
                                type="button"
                                onClick={() => {
                                  setSelectedChip(chip.id);
                                  setDeviceName(pick(chip.name, lang));
                                  setWattsStr(String(chip.watts));
                                  setHoursStr(String(chip.hours));
                                }}
                                className={`min-h-[34px] px-2.5 py-1 rounded-[10px] text-[12px] font-semibold border transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#0F6E64] text-white border-[#0F6E64]'
                                    : 'bg-white text-[#33403C] border-[#D0D7D4] hover:border-[#0F6E64]'
                                }`}
                              >
                                {pick(chip.name, lang)}
                              </button>
                            );
                          })}
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#5B6763] mb-1">
                            {pick(STRINGS.energy.deviceName, lang)}
                          </label>
                          <input
                            type="text"
                            value={deviceName}
                            onChange={(e) => setDeviceName(e.target.value)}
                            placeholder={pick(STRINGS.energy.deviceNamePh, lang)}
                            className="w-full h-[42px] px-3 rounded-[10px] bg-white border border-[#D0D7D4] text-[13px] text-[#17211F] focus:outline-none focus:border-[#0F6E64]"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-semibold text-[#5B6763] mb-1">
                              {pick(STRINGS.energy.powerWatts, lang)}
                            </label>
                            <input
                              type="number"
                              min="1"
                              step="any"
                              value={wattsStr}
                              onChange={(e) => setWattsStr(e.target.value)}
                              className="w-full h-[42px] px-3 rounded-[10px] bg-white border border-[#D0D7D4] text-[13px] text-[#17211F] tabular-nums focus:outline-none focus:border-[#0F6E64]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-[#5B6763] mb-1">
                              {pick(STRINGS.energy.hoursPerDay, lang)}
                            </label>
                            <input
                              type="number"
                              min="0"
                              max="24"
                              step="0.5"
                              value={hoursStr}
                              onChange={(e) => setHoursStr(e.target.value)}
                              className="w-full h-[42px] px-3 rounded-[10px] bg-white border border-[#D0D7D4] text-[13px] text-[#17211F] tabular-nums focus:outline-none focus:border-[#0F6E64]"
                            />
                          </div>
                        </div>

                        {/* Live preview */}
                        <div className="bg-white rounded-[10px] px-3 py-2 flex items-center justify-between text-[12px] border border-[#E3E8E6]">
                          <span className="text-[#5B6763]">
                            {pick(STRINGS.energy.willUseAbout, lang)}
                          </span>
                          <span className="font-bold text-[#17211F] tabular-nums">
                            {previewValid
                              ? lang === 'ar'
                                ? `${formatNum(previewKwh)} kWh بالشهر · ~${formatNum(previewAed)} درهم`
                                : `${formatNum(previewKwh)} kWh/month · ~${formatNum(previewAed)} AED`
                              : '—'}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="submit"
                            className="h-[44px] rounded-[12px] bg-[#0F6E64] hover:bg-[#0B5249] text-white text-[14px] font-bold cursor-pointer"
                          >
                            {pick(STRINGS.energy.addDeviceBtn, lang)}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAddingRoomId(null);
                              resetForm();
                            }}
                            className="h-[44px] rounded-[12px] bg-white border border-[#D0D7D4] text-[#33403C] text-[14px] font-bold hover:bg-[#F5F6F4] cursor-pointer"
                          >
                            {pick(STRINGS.common.cancel, lang)}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openAddForm(room.id)}
                        className="h-[44px] w-full rounded-[12px] border border-dashed border-[#0F6E64]/60 text-[#0F6E64] hover:bg-[#EEF6F5] text-[13px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <span className="w-5 h-5 rounded-full bg-[#EEF6F5] flex items-center justify-center">
                          <Icon name="plus" size={13} strokeWidth={2.5} />
                        </span>
                        <span>{pick(STRINGS.energy.addDevice, lang)}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
