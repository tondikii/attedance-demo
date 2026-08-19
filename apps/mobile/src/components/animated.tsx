/**
 * Animated primitives for the mobile app (2B polish).
 * Uses React Native's built-in Animated API (zero extra deps, GPU-friendly).
 * Respects reduced-motion via AccessibilityInfo.
 */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, AccessibilityInfo } from "react-native";

/** Fade + slide-up on mount. Used for screens/cards. */
export function FadeInView({
  children,
  delay = 0,
  y = 16,
  duration = 260,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(y)).current;
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) setReduce(value);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (reduce) {
      opacity.setValue(1);
      translateY.setValue(0);
      return;
    }
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration, delay, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
      Animated.timing(translateY, { toValue: 0, duration, delay, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
    ]).start();
  }, [reduce, opacity, translateY, duration, delay]);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}

/** Scale + fade pop-in. Used for modals/dialogs. */
export function PopInView({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const scale = useRef(new Animated.Value(0.94)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(scale, { toValue: 1, duration: 220, delay, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
      Animated.timing(opacity, { toValue: 1, duration: 180, delay, useNativeDriver: true }),
    ]).start();
  }, [scale, opacity, delay]);

  return (
    <Animated.View style={{ opacity, transform: [{ scale }] }}>
      {children}
    </Animated.View>
  );
}

/** Sequential stagger wrapper: renders children with incremental delay. */
export function StaggerView({
  children,
  baseDelay = 0,
  step = 70,
}: {
  children: ReactNode[];
  baseDelay?: number;
  step?: number;
}) {
  const list = Array.isArray(children) ? children : [children];
  return (
    <>
      {list.map((child, index) => (
        <FadeInView key={index} delay={baseDelay + index * step} y={12}>
          {child}
        </FadeInView>
      ))}
    </>
  );
}
