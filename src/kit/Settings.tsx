// Kaotic Chainz app kit: generated copy. Edit in app-portfolio/kit, then run scripts/sync-kit.sh.
// The shared Settings screen: premium, one daily reminder, your data, about.
// Each app passes its own sections in `children` (shown first).
import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { useAdSettings } from './ads';
import { arcade } from './arcade/screens';
import { debugEvents, analyticsMode } from './analytics';
import { deleteAllData, exportData } from './data';
import { useFeedback } from './feedback';
import { PaywallSheet } from './Paywall';
import { andList, appName } from './plans';
import { prefsStore } from './prefs';
import { usePremium } from './premium';
import { disableReminder, enableDailyReminder, reminderError, remindersSupported } from './reminders';
import { TEST_MODE } from './Root';
import { useTheme } from './theme';
import { swatch, themeIsFree, THEMES } from './themes';
import { Platform, Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Body, Button, Card, Chip, Divider, Field, H1, ListRow, Muted, Note, Row, Screen, Section, Sheet, Toggle } from './ui';

const HOURS = [7, 8, 9, 12, 17, 19, 21];
const WEEKDAYS = [
  { n: 2, label: 'Mon' },
  { n: 3, label: 'Tue' },
  { n: 4, label: 'Wed' },
  { n: 5, label: 'Thu' },
  { n: 6, label: 'Fri' },
  { n: 7, label: 'Sat' },
  { n: 1, label: 'Sun' },
];
/** Phones back apps up to the owner's own Google or iCloud account, unless the app opts out (Android). */
export function backupNote(os: string = Platform.OS, allowBackup: boolean | undefined = Constants.expoConfig?.android?.allowBackup): string {
  if (os === 'web') return '';
  return os === 'android' && allowBackup === false
    ? "It's also left out of your phone's cloud backup, so it may not move to a new phone by itself."
    : "Your phone's own backup may include it, if you have that switched on.";
}

const label = (h: number) => (h === 12 ? '12pm' : h < 12 ? `${h}am` : `${h - 12}pm`);

export function KitSettings({ children, reminder, onDataDeleted }: { children?: ReactNode; reminder?: { title: string; body: string; explain: string; weekly?: boolean }; onDataDeleted?: () => void }) {
  const { brand, themeId, chosenTheme, c } = useTheme();
  const { isPremium, mode, restore, access, manageSubscriptions, test, reviewerCodeEnabled, reviewer, unlockWithCode } = usePremium();
  const [codeOpen, setCodeOpen] = useState(false);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const { toast, confirm } = useFeedback();
  const usePrefs = prefsStore(brand.slug);
  const prefs = usePrefs();
  const [paywall, setPaywall] = useState<false | 'app_premium' | 'all_access'>(false);
  const [showDebug, setShowDebug] = useState(false);
  const ads = useAdSettings();
  const version = Constants.expoConfig?.version ?? '1.0.0';
  const reminderId = `${brand.slug}-daily`;

  const weekday = reminder?.weekly ? (prefs.reminder.weekday ?? 6) : undefined;
  const setReminder = async (on: boolean, hour = prefs.reminder.hour, day = weekday) => {
    if (!reminder) return;
    if (!on) {
      await disableReminder(reminderId);
      prefs.setReminder({ on: false });
      return;
    }
    const r = await enableDailyReminder({ id: reminderId, hour, minute: 0, title: reminder.title, body: reminder.body, weekday: day });
    const err = reminderError(r);
    if (err) {
      toast(err);
      prefs.setReminder({ on: false });
      return;
    }
    prefs.setReminder({ on: true, hour, weekday: day });
    const dayName = WEEKDAYS.find((w) => w.n === day)?.label;
    toast(day != null ? `Reminder set for ${dayName}s at ${label(hour)}.` : `Reminder set for ${label(hour)} each day.`);
  };

  return (
    <Screen testID="settings">
      <H1>Settings</H1>
      {children}

      <Section title="Theme">
        <Muted>{isPremium ? 'All 20 themes are yours. The app icon changes colour too.' : 'Six themes are free. Premium unlocks all 20, and the app icon changes to match.'}</Muted>
        {chosenTheme && chosenTheme !== themeId && !isPremium ? <Note>Your chosen theme comes back when Premium is on again.</Note> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }} accessibilityRole="radiogroup" accessibilityLabel="Theme">
          {[...THEMES].sort((a, b) => Number(themeIsFree(b.id, brand.defaultTheme)) - Number(themeIsFree(a.id, brand.defaultTheme))).map((t) => {
            const on = themeId === t.id;
            const locked = !isPremium && !themeIsFree(t.id, brand.defaultTheme);
            return (
              <Pressable
                key={t.id}
                accessibilityRole="radio"
                aria-checked={on}
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${t.name}${t.id === brand.defaultTheme ? ' (default)' : ''}${locked ? ', Premium' : ''}`}
                onPress={() => (locked ? setPaywall('app_premium') : prefs.setTheme(t.id === brand.defaultTheme ? undefined : t.id))}
                testID={`theme-${t.id}`}
                style={{ alignItems: 'center', width: 64, gap: 4 }}
              >
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: swatch(t.id), borderWidth: on ? 4 : 2, borderColor: on ? c.text : c.border, alignItems: 'center', justifyContent: 'center', opacity: locked ? 0.55 : 1 }}>
                  {locked ? <Ionicons name="lock-closed" size={14} color={c.text} /> : null}
                </View>
                <Text style={{ fontSize: 11, color: c.textMuted, textAlign: 'center' }} numberOfLines={1}>
                  {t.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Section>

      <Section title="Premium">
        <Card>
          {access.billingIssue ? <Note tone="warning">{"Your last payment didn't go through. The store is retrying; update your payment details to keep Premium."}</Note> : null}
          {access.overlapping.length ? (
            <Note tone="warning">{`You have All Access plus ${andList(access.overlapping.map((id) => `${appName(id.replace(/_premium$/, ''))} Premium`))} still renewing. Cancel the extra in your store subscriptions so you are not paying twice.`}</Note>
          ) : null}
          <ListRow
            icon="star-outline"
            title={isPremium ? (access.premiumSource === 'all_access' ? 'Premium is on (KC All Access)' : 'Premium is on') : `${brand.name} Premium`}
            subtitle={isPremium ? (reviewer ? 'Unlocked with an access code' : mode === 'test' ? 'Test mode' : 'Thank you!') : access.expired.length ? 'Your subscription ended. Your data is all still here.' : brand.premiumPerks[0]}
            onPress={() => setPaywall('app_premium')}
            testID="settings-premium"
          />
          <Divider />
          <ListRow
            icon="planet-outline"
            title="KC All Access"
            subtitle={access.allAccess ? 'On: Premium in every app, every game' : access.arcadePermanent ? 'Every game is yours. Add Premium in every app.' : 'Premium in every KC app, every game yours forever'}
            onPress={() => setPaywall('all_access')}
            testID="settings-allaccess"
          />
          {arcade() ? (
            <>
              <Divider />
              <ListRow
                icon="game-controller-outline"
                title={`Play the ${arcade()!.catalog.title}`}
                subtitle={`${arcade()!.catalog.games.length} quick games · ${access.arcade ? 'all unlocked' : access.games.length ? `${access.games.length} bought, yours to keep` : 'buy single games, or get them all with Premium'}`}
                onPress={() => router.push('/arcade' as never)}
                testID="settings-play-arcade"
              />
            </>
          ) : null}
          <Divider />
          <ListRow
            icon="refresh"
            title="Restore purchases"
            testID="settings-restore"
            onPress={async () => {
              const r = await restore();
              toast(r.message);
            }}
          />
          {reviewerCodeEnabled && !reviewer ? (
            <>
              <Divider />
              <ListRow icon="key-outline" title="Enter access code" subtitle="For app store reviewers" onPress={() => setCodeOpen(true)} testID="settings-access-code" />
            </>
          ) : null}
          {(access.appPremium || access.allAccess) && mode === 'live' ? (
            <>
              <Divider />
              <ListRow icon="card-outline" title="Manage subscription" subtitle="Change or cancel in your store account" onPress={manageSubscriptions} />
            </>
          ) : null}
        </Card>
      </Section>

      {ads && (ads.showAdsRow || ads.privacyRequired) ? (
        <Section title="Ads">
          <Card>
            {ads.showAdsRow ? (
              <ListRow icon="eye-off-outline" title="Go ad-free" subtitle="Premium removes every ad" onPress={() => setPaywall('app_premium')} testID="settings-adfree" />
            ) : null}
            {ads.privacyRequired ? (
              <>
                {ads.showAdsRow ? <Divider /> : null}
                <ListRow
                  icon="shield-half-outline"
                  title="Privacy and ad choices"
                  subtitle="Change what you agreed to for ads, any time"
                  testID="settings-adchoices"
                  onPress={async () => {
                    try {
                      await ads.showPrivacyOptions();
                    } catch {
                      toast("Couldn't open your ad choices. Please try again in a moment.");
                    }
                  }}
                />
              </>
            ) : null}
            {ads.showAdsRow ? (
              <>
                <Divider />
                <ListRow
                  icon="flag-outline"
                  title="Report an ad"
                  subtitle="An ad that's offensive, misleading or broken"
                  testID="settings-reportad"
                  onPress={() =>
                    Linking.openURL(
                      `mailto:${brand.supportEmail}?subject=${encodeURIComponent(`Report an ad in ${brand.name}`)}&body=${encodeURIComponent('What was the ad for, and where did you see it? A screenshot helps.\n\n')}`,
                    )
                  }
                />
              </>
            ) : null}
          </Card>
        </Section>
      ) : null}

      {reminder ? (
        <Section title="Reminder">
          <Card>
            <Toggle label={reminder.weekly ? 'Weekly reminder' : 'Daily reminder'} hint={reminder.explain} value={prefs.reminder.on} onChange={(v) => setReminder(v)} testID="settings-reminder" />
            {prefs.reminder.on && reminder.weekly ? (
              <Row wrap gap={8}>
                {WEEKDAYS.map((w) => (
                  <Chip key={w.n} label={w.label} selected={weekday === w.n} onPress={() => setReminder(true, prefs.reminder.hour, w.n)} />
                ))}
              </Row>
            ) : null}
            {prefs.reminder.on ? (
              <Row wrap gap={8}>
                {HOURS.map((h) => (
                  <Chip key={h} label={label(h)} selected={prefs.reminder.hour === h} onPress={() => setReminder(true, h)} />
                ))}
              </Row>
            ) : null}
            {!remindersSupported ? <Muted>Reminders work in the phone app.</Muted> : null}
          </Card>
        </Section>
      ) : null}

      <Section title="Your data">
        <Card>
          <Muted>{`Everything you add is stored on this device, and we never get a copy. ${backupNote()}`}</Muted>
          <ListRow
            icon="download-outline"
            title="Export my data"
            subtitle="A JSON file you can keep or open anywhere"
            testID="settings-export"
            onPress={async () => {
              const r = await exportData(brand.slug, version);
              if (!r.ok) toast(r.message);
            }}
          />
          <Divider />
          <ListRow
            icon="trash-outline"
            title="Delete all my data"
            danger
            testID="settings-delete"
            onPress={async () => {
              const ok = await confirm({
                title: 'Delete everything?',
                body: `This removes all your ${brand.name} data from this device. It can't be undone. Export first if you want a copy.`,
                confirmLabel: 'Delete everything',
                destructive: true,
              });
              if (!ok) return;
              await disableReminder(reminderId);
              deleteAllData(brand.slug);
              onDataDeleted?.();
              toast('All your data has been deleted.');
            }}
          />
        </Card>
      </Section>

      <Section title="About">
        <Card>
          <ListRow icon="shield-checkmark-outline" title="Privacy policy" onPress={() => WebBrowser.openBrowserAsync(brand.privacyUrl)} />
          <Divider />
          <ListRow icon="document-text-outline" title="Terms" onPress={() => WebBrowser.openBrowserAsync(brand.termsUrl)} />
          <Divider />
          <ListRow icon="chatbubble-ellipses-outline" title="Ideas and feedback" subtitle="Vote on what we build next" onPress={() => WebBrowser.openBrowserAsync(`https://kaoticchainz.com/feedback?app=${brand.slug}`)} />
          <Divider />
          <ListRow icon="mail-outline" title="Contact us" subtitle={brand.supportEmail} onPress={() => Linking.openURL(`mailto:${brand.supportEmail}?subject=${encodeURIComponent(brand.name)}`)} />
        </Card>
        <Muted center>{`${brand.name} ${version}\nA Kaotic Chainz Production`}</Muted>
      </Section>

      {TEST_MODE ? (
        <Section title="Developer (test builds only)">
          <Card>
            <ListRow icon="analytics-outline" title={`Analytics: ${analyticsMode()} mode`} subtitle="Show the last events" onPress={() => setShowDebug((v) => !v)} />
            {showDebug ? debugEvents().slice(0, 15).map((e, i) => <Muted key={i}>{`${e.event} ${JSON.stringify(e.props)}`}</Muted>) : null}
            {ads?.debug ? (
              <>
                <Divider />
                <Muted>{`Ads (Google test ads only): ${ads.debug.started ? 'on' : 'off'} · consent ${ads.debug.consent.canRequestAds ? 'ok' : 'none'} · session ${ads.debug.sessions} · full-screen today ${ads.debug.fullscreenToday} · rewarded today ${ads.debug.rewardedToday}${ads.debug.variants.length ? ` · ${ads.debug.variants.join(', ')}` : ''}`}</Muted>
                {ads.debug.slots.map((l) => (
                  <Muted key={l}>{l}</Muted>
                ))}
                {ads.debug.recent.slice(0, 5).map((r, i) => (
                  <Muted key={i}>{`${r.placement}: ${r.result}`}</Muted>
                ))}
                {ads.inspector ? <ListRow icon="bug-outline" title="Ad Inspector" subtitle="Google's tool: every ad source and why it filled" onPress={() => void ads.inspector?.()} /> : null}
              </>
            ) : null}
            {test ? (
              <>
                <Divider />
                <Muted>Test store: simulate what real subscribers go through.</Muted>
                <Row wrap gap={8}>
                  <Chip label="Expire subs" onPress={() => test.expireAll()} testID="test-expire" />
                  <Chip label="Billing issue" onPress={() => test.billingIssue()} />
                  <Chip label="Cancel renewals" onPress={() => test.cancelRenewals()} />
                  <Chip label="Next: cancelled" onPress={() => test.failNext('1')} />
                  <Chip label="Next: pending" onPress={() => test.failNext('20')} />
                  <Chip label="Next: offline" onPress={() => test.failNext('10')} />
                  <Chip label="Reset purchases" onPress={() => test.reset()} testID="test-reset" />
                  <Chip label={access.signedIn ? 'Sign out (KC account)' : 'Sign in (KC account)'} onPress={() => (access.signedIn ? test.signOut() : test.signIn())} testID="test-signin" />
                </Row>
              </>
            ) : null}
          </Card>
        </Section>
      ) : null}

      <Sheet visible={codeOpen} onClose={() => setCodeOpen(false)} title="Enter access code" testID="access-code-sheet">
        <Muted>Unlocks every paid feature on this device, for app store review.</Muted>
        <Field
          label="Access code"
          value={code}
          onChangeText={(t) => {
            setCode(t);
            setCodeError(null);
          }}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry
          error={codeError}
          testID="access-code-input"
        />
        <Button
          title="Unlock"
          testID="access-code-submit"
          onPress={() => {
            if (unlockWithCode(code)) {
              setCode('');
              setCodeOpen(false);
              toast('Unlocked: every paid feature is on for this device.');
            } else setCodeError("That code didn't work. Check it and try again.");
          }}
        />
      </Sheet>
      <PaywallSheet visible={!!paywall} onClose={() => setPaywall(false)} line={paywall || 'app_premium'} />
      <Body> </Body>
    </Screen>
  );
}
