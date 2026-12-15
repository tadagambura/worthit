// Kaotic Chainz app kit: generated copy. Edit in app-portfolio/kit, then run scripts/sync-kit.sh.
// First run: one short welcome, then straight to the first useful thing. No sign-up, no
// permissions, no questions, no tour. Each app decides where "start" goes; "look around" never blocks.
import { router } from 'expo-router';
import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { track } from './analytics';
import { beginFirstVisit } from './startup/state';
import { Body, Button, Display, Row, Screen } from './ui';

export type IntroContent = {
  title: string;
  body: string;
  /** Decorative: hidden from screen readers. */
  art: ReactNode;
  /** At most two one-line extras, for things worth knowing before starting (such as privacy). */
  points?: { emoji: string; text: string }[];
  /** Says what happens next, and must be true: "Add my first item" opens that screen. */
  cta: string;
};

export function Intro({ title, body, art, points = [], cta, onStart, onSkip }: IntroContent & { onStart: () => void; onSkip?: () => void }) {
  const finish = (skipped: boolean, next: () => void) => {
    track('onboarding_completed', { skipped, steps_seen: 1 });
    beginFirstVisit();
    next();
  };
  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        <View style={{ gap: 8, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
          <Button title={cta} onPress={() => finish(false, onStart)} testID="intro-start" />
          {onSkip ? <Button title="Look around first" variant="ghost" onPress={() => finish(true, onSkip)} testID="intro-skip" /> : null}
        </View>
      }
      testID="intro"
    >
      <View aria-hidden importantForAccessibility="no-hide-descendants" style={{ alignItems: 'center', paddingVertical: 24, minHeight: 200, justifyContent: 'center' }}>
        {art}
      </View>
      <Display center>{title}</Display>
      <Body center>{body}</Body>
      {points.length ? (
        // A real width: without one, phones shrink the flexible text to nothing (browsers don't).
        <View style={{ gap: 12, paddingTop: 12, alignSelf: 'center', width: '100%', maxWidth: 420 }}>
          {points.slice(0, 2).map((p) => (
            <Row key={p.text} gap={12} style={{ alignItems: 'flex-start' }}>
              <View aria-hidden importantForAccessibility="no-hide-descendants">
                <Text style={{ fontSize: 22 }}>{p.emoji}</Text>
              </View>
              <Body style={{ flex: 1 }}>{p.text}</Body>
            </Row>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

/**
 * Shows the welcome over the app until it's done once. While it is up, the app behind it can't be
 * reached by a screen reader or the keyboard.
 *
 * `start` is the screen the main button opens. Leave it out when the home screen is already the
 * first useful action: then there is one button, because "look around" would do the same thing.
 */
export function FirstRun({ show, onDone, start, children, ...intro }: IntroContent & { show: boolean; onDone: () => void; start?: string; children: ReactNode }) {
  const behind = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (Platform.OS === 'web' && behind.current) (behind.current as unknown as HTMLElement).inert = show;
  }, [show]);
  return (
    <>
      <View ref={behind} style={{ flex: 1 }} aria-hidden={show} importantForAccessibility={show ? 'no-hide-descendants' : 'auto'}>
        {children}
      </View>
      {show ? (
        <View style={StyleSheet.absoluteFill}>
          <Intro
            {...intro}
            onStart={() => {
              onDone();
              if (start) router.push(start as never);
            }}
            onSkip={start ? onDone : undefined}
          />
        </View>
      ) : null}
    </>
  );
}

/** A big emoji for the welcome. */
export function IntroEmoji({ children }: { children: string }) {
  return <Text style={{ fontSize: 96 }}>{children}</Text>;
}
