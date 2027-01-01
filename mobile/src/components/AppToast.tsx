import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { CheckCircle2, CircleAlert, Info, ShoppingBag, X } from 'lucide-react-native';
import { COLORS } from '@/theme/tokens';

export type ToastStyle =
  | 'clean'
  | 'stack'
  | 'glass'
  | 'undo'
  | 'pop'
  | 'error'
  | 'processing'
  | 'swipe'
  | 'chat'
  | 'confetti';

interface ToastInput {
  title: string;
  message?: string;
  style?: ToastStyle;
  duration?: number;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastContextValue {
  showToast: (input: ToastInput) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const STYLE_CONFIG: Record<
  ToastStyle,
  { background: string; border: string; icon: typeof Info; iconColor: string }
> = {
  clean: { background: COLORS.charcoal, border: COLORS.border, icon: CheckCircle2, iconColor: COLORS.success },
  stack: { background: COLORS.surface, border: COLORS.purple, icon: Info, iconColor: COLORS.purpleSoft },
  glass: { background: 'rgba(33,30,41,0.92)', border: 'rgba(255,255,255,0.18)', icon: ShoppingBag, iconColor: COLORS.orange },
  undo: { background: COLORS.charcoal, border: COLORS.orange, icon: X, iconColor: COLORS.orange },
  pop: { background: COLORS.purple, border: COLORS.purpleSoft, icon: CheckCircle2, iconColor: COLORS.white },
  error: { background: '#351419', border: COLORS.danger, icon: CircleAlert, iconColor: COLORS.danger },
  processing: { background: COLORS.surface, border: COLORS.orange, icon: Info, iconColor: COLORS.orange },
  swipe: { background: COLORS.charcoal, border: COLORS.purple, icon: Info, iconColor: COLORS.purpleSoft },
  chat: { background: '#162A2A', border: COLORS.success, icon: Info, iconColor: COLORS.success },
  confetti: { background: '#2A1C08', border: COLORS.orange, icon: CheckCircle2, iconColor: COLORS.orange },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastInput | null>(null);
  const translateY = useRef(new Animated.Value(-120)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    Animated.parallel([
      Animated.timing(translateY, { toValue: -120, duration: 180, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished) setToast(null);
    });
  }, [opacity, translateY]);

  const showToast = useCallback(
    (input: ToastInput) => {
      if (timer.current) clearTimeout(timer.current);
      setToast(input);
      translateY.setValue(-120);
      opacity.setValue(0);
      Animated.parallel([
        Animated.timing(translateY, { toValue: 0, duration: 220, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
      ]).start();
      timer.current = setTimeout(hide, input.duration ?? 4200);
    },
    [hide, opacity, translateY]
  );

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const config = toast ? STYLE_CONFIG[toast.style ?? 'clean'] : STYLE_CONFIG.clean;
  const Icon = config.icon;

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <Animated.View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            zIndex: 1000,
            top: 18,
            left: 16,
            right: 16,
            alignItems: 'center',
            opacity,
            transform: [{ translateY }],
          }}
        >
          <View
            style={{
              width: '100%',
              maxWidth: 520,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              paddingHorizontal: 14,
              paddingVertical: 12,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: config.border,
              backgroundColor: config.background,
              shadowColor: '#000',
              shadowOpacity: 0.32,
              shadowRadius: 18,
              shadowOffset: { width: 0, height: 8 },
            }}
          >
            <Icon size={20} color={config.iconColor} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: COLORS.white, fontSize: 13, fontWeight: '700' }}>{toast.title}</Text>
              {toast.message && (
                <Text style={{ color: COLORS.muted, fontSize: 12, lineHeight: 17, marginTop: 2 }}>
                  {toast.message}
                </Text>
              )}
            </View>
            {toast.actionLabel && toast.onAction && (
              <Pressable onPress={toast.onAction} style={{ paddingHorizontal: 8, paddingVertical: 6 }}>
                <Text style={{ color: COLORS.orange, fontSize: 12, fontWeight: '700' }}>{toast.actionLabel}</Text>
              </Pressable>
            )}
            <Pressable onPress={hide} hitSlop={10} style={{ padding: 4 }}>
              <X size={16} color={COLORS.muted} />
            </Pressable>
          </View>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
