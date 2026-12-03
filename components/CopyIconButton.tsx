import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { AppText } from '@/components/Text'
import { colors } from '@/lib/theme'

type CopyIconButtonProps = {
  onPress: () => void
  state: 'idle' | 'copying' | 'copied'
  disabled?: boolean
  /** What the button does, shown on hover (iPad trackpad, Mac) and read by VoiceOver. */
  label: string
  size?: number
}

/**
 * The standard copy icon (two overlapping squares) instead of a text pill.
 * Turns into a green checkmark once copied. Hovering with a pointer shows
 * what it does, for anyone who doesn't know the symbol.
 */
export function CopyIconButton({ onPress, state, disabled, label, size = 20 }: CopyIconButtonProps) {
  const [hovered, setHovered] = useState(false)
  const copied = state === 'copied'
  const tip = copied ? 'Copied' : state === 'copying' ? 'Copying...' : label
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={onPress}
        disabled={disabled || state === 'copying'}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        accessibilityRole="button"
        accessibilityLabel={tip}
        hitSlop={6}
        style={({ pressed }) => [styles.button, (pressed || hovered) && styles.active, state === 'copying' && styles.busy]}
      >
        <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={size} color={copied ? colors.green : hovered ? colors.textPrimary : colors.textSecondary} />
      </Pressable>
      {hovered ? (
        <View pointerEvents="none" style={styles.tip}>
          <AppText style={styles.tipText} numberOfLines={1}>{tip}</AppText>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { position: 'relative', zIndex: 10 },
  button: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  active: { backgroundColor: 'rgba(255,255,255,.06)' },
  busy: { opacity: 0.5 },
  tip: {
    position: 'absolute', top: 40, right: 0,
    backgroundColor: '#1C2338', borderColor: '#27304A', borderWidth: 1, borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 5,
  },
  tipText: { color: colors.textPrimary, fontSize: 11, fontWeight: '600' },
})
