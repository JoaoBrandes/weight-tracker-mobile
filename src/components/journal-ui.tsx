import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { PropsWithChildren, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { JournalColors, JournalRadius, JournalSpacing } from '@/constants/journal';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useJournalColors() {
  const scheme = useColorScheme();
  return JournalColors[scheme === 'dark' ? 'dark' : 'light'];
}

export function JournalScreen({
  children,
  footer,
}: PropsWithChildren<{ footer?: ReactNode }>) {
  const insets = useSafeAreaInsets();
  const colors = useJournalColors();

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: colors.background,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + JournalSpacing.xl,
            paddingBottom: footer ? 132 : insets.bottom + JournalSpacing.xl,
          },
        ]}>
        {children}
      </ScrollView>
      {footer ? (
        <View
          style={[
            styles.footer,
            {
              paddingBottom: insets.bottom + JournalSpacing.lg,
              backgroundColor: colors.background,
              borderTopColor: colors.outlineVariant,
            },
          ]}>
          {footer}
        </View>
      ) : null}
    </View>
  );
}

export function JournalHeader({
  title,
  onBack,
}: {
  title: string;
  onBack: () => void;
}) {
  const colors = useJournalColors();
  return (
    <View style={styles.header}>
      <IconButton
        accessibilityLabel="Voltar"
        onPress={onBack}
        name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
      />
      <Text style={[styles.headerTitle, { color: colors.onSurface }]}>{title}</Text>
    </View>
  );
}

export function JournalCard({
  children,
  style,
}: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const colors = useJournalColors();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.outlineVariant,
        },
        style,
      ]}>
      {children}
    </View>
  );
}

export function IconButton({
  onPress,
  name,
  accessibilityLabel,
}: {
  onPress: () => void;
  name: SymbolViewProps['name'];
  accessibilityLabel: string;
}) {
  const colors = useJournalColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        {
          backgroundColor: colors.surface,
          borderColor: colors.outlineVariant,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      <SymbolView
        name={name}
        tintColor={colors.onSurface}
        size={20}
      />
    </Pressable>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  icon,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: SymbolViewProps['name'];
}) {
  const colors = useJournalColors();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        {
          backgroundColor: colors.primary,
          opacity: disabled ? 0.45 : pressed ? 0.8 : 1,
        },
      ]}>
      {icon ? (
        <SymbolView name={icon} tintColor={colors.onPrimary} size={20} />
      ) : null}
      <Text style={[styles.primaryButtonText, { color: colors.onPrimary }]}>{label}</Text>
    </Pressable>
  );
}

export function SegmentedControl({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  const colors = useJournalColors();
  return (
    <View style={[styles.segmented, { backgroundColor: colors.surfaceLow }]}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[
              styles.segment,
              {
                backgroundColor: selected ? colors.primary : 'transparent',
              },
            ]}>
            <Text
              style={[
                styles.segmentText,
                { color: selected ? colors.onPrimary : colors.onSurfaceVariant },
              ]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function TextField({
  label,
  unit,
  containerStyle,
  ...props
}: TextInputProps & {
  label: string;
  unit?: string;
  containerStyle?: StyleProp<ViewStyle>;
}) {
  const colors = useJournalColors();
  return (
    <View style={[styles.field, containerStyle]}>
      <Text style={[styles.label, { color: colors.onSurface }]}>{label}</Text>
      <View style={styles.inputWrap}>
        <TextInput
          {...props}
          placeholderTextColor={colors.outline}
          style={[
            styles.input,
            {
              color: colors.onSurface,
              backgroundColor: colors.surfaceLow,
              borderColor: colors.outlineVariant,
              paddingRight: unit ? 52 : JournalSpacing.lg,
            },
            props.style,
          ]}
        />
        {unit ? (
          <Text style={[styles.unit, { color: colors.onSurfaceVariant }]}>{unit}</Text>
        ) : null}
      </View>
    </View>
  );
}

export function StatusBanner({ message }: { message: string }) {
  const colors = useJournalColors();
  return (
    <View style={[styles.banner, { backgroundColor: colors.successContainer }]}>
      <SymbolView
        name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
        tintColor={colors.onSuccessContainer}
        size={20}
      />
      <Text style={[styles.bannerText, { color: colors.onSuccessContainer }]}>{message}</Text>
    </View>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  const colors = useJournalColors();
  return (
    <View style={[styles.banner, { backgroundColor: colors.errorContainer }]}>
      <Text style={[styles.bannerText, { color: colors.onErrorContainer }]}>{message}</Text>
    </View>
  );
}

export function LoadingView() {
  const colors = useJournalColors();
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}

export function LocalFooter() {
  const colors = useJournalColors();
  return (
    <View style={styles.localFooter}>
      <SymbolView
        name={{ ios: 'lock.fill', android: 'lock', web: 'lock' }}
        tintColor={colors.onSurfaceVariant}
        size={16}
      />
      <Text style={[styles.localFooterText, { color: colors.onSurfaceVariant }]}>
        Salvo localmente neste aparelho. Sem necessidade de conta.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: JournalSpacing.page,
    gap: JournalSpacing.xl,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: JournalSpacing.page,
    paddingTop: JournalSpacing.md,
    borderTopWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: JournalSpacing.md,
  },
  headerTitle: {
    flex: 1,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: JournalRadius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderRadius: JournalRadius.xl,
    borderWidth: 1,
    padding: JournalSpacing.xl,
    gap: JournalSpacing.lg,
  },
  primaryButton: {
    minHeight: 56,
    borderRadius: JournalRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: JournalSpacing.sm,
    paddingHorizontal: JournalSpacing.xl,
  },
  primaryButtonText: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  segmented: {
    flexDirection: 'row',
    borderRadius: JournalRadius.full,
    padding: JournalSpacing.xs,
    gap: JournalSpacing.xs,
  },
  segment: {
    minHeight: 32,
    borderRadius: JournalRadius.full,
    paddingHorizontal: JournalSpacing.md,
    justifyContent: 'center',
  },
  segmentText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  field: {
    gap: JournalSpacing.sm,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  inputWrap: {
    position: 'relative',
  },
  input: {
    width: '100%',
    minHeight: 56,
    borderRadius: JournalRadius.md,
    borderWidth: 1,
    paddingHorizontal: JournalSpacing.lg,
    fontSize: 16,
    lineHeight: 24,
  },
  unit: {
    position: 'absolute',
    right: JournalSpacing.lg,
    top: 16,
    fontSize: 16,
    lineHeight: 24,
  },
  banner: {
    borderRadius: JournalRadius.md,
    paddingHorizontal: JournalSpacing.lg,
    paddingVertical: JournalSpacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: JournalSpacing.sm,
  },
  bannerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  loading: {
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
  },
  localFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: JournalSpacing.xs,
  },
  localFooterText: {
    flexShrink: 1,
    fontSize: 12,
    lineHeight: 16,
  },
});
