import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { Screen } from '@/components/screen';
import { useRepo } from '@/data/repo-provider';
import { AVATARS } from '@/data/seed';
import { useFocusData } from '@/lib/use-focus-data';
import { colors, radius, roundedFont, spacing } from '@/theme';

export default function KidSelectScreen() {
  const repo = useRepo();
  const router = useRouter();
  const { data: kids, reload } = useFocusData(useCallback(() => repo.listKids(), [repo]));

  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<string | null>(null);
  const [managing, setManaging] = useState(false);
  const [armedId, setArmedId] = useState<string | null>(null);
  const armTimer = useRef<ReturnType<typeof setTimeout>>(null);
  useEffect(() => () => clearTimeout(armTimer.current ?? undefined), []);

  if (!kids) return null;
  const showCreate = creating || kids.length === 0;

  async function addKid() {
    if (!name.trim() || !avatar) return;
    const kid = await repo.createKid(name.trim(), avatar);
    setCreating(false);
    setName('');
    setAvatar(null);
    router.push(`/kid/${kid.id}`);
  }

  async function removeKid(kidId: string) {
    clearTimeout(armTimer.current ?? undefined);
    if (armedId !== kidId) {
      setArmedId(kidId);
      armTimer.current = setTimeout(() => setArmedId(null), 3000);
      return;
    }
    setArmedId(null);
    await repo.deleteKid(kidId);
    await reload();
  }

  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.title}>Dollarbucks 💵</Text>
        <Text style={styles.subtitle}>Do chores. Earn Dollarbucks!</Text>
      </View>

      {kids.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Who’s doing chores today?</Text>
          <View style={styles.kidGrid}>
            {kids.map((kid) => (
              <Pressable
                key={kid.id}
                onPress={managing ? undefined : () => router.push(`/kid/${kid.id}`)}
                style={({ pressed }) => [
                  styles.kidCard,
                  pressed && !managing && styles.pressed,
                ]}
              >
                <Text style={styles.kidAvatar}>{kid.avatar}</Text>
                <Text style={styles.kidName}>{kid.name}</Text>
                {managing && (
                  <Pressable
                    onPress={() => removeKid(kid.id)}
                    hitSlop={8}
                    style={[
                      styles.removePill,
                      armedId === kid.id && styles.removePillArmed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.removePillText,
                        armedId === kid.id && styles.removePillTextArmed,
                      ]}
                    >
                      {armedId === kid.id ? 'Tap again to remove!' : '✕ Remove'}
                    </Text>
                  </Pressable>
                )}
              </Pressable>
            ))}
          </View>
        </>
      )}

      {showCreate ? (
        <View style={styles.createCard}>
          <Text style={styles.sectionTitle}>
            {kids.length === 0 ? 'Add your first kid! 🎉' : 'Add a kid'}
          </Text>
          <Text style={styles.fieldLabel}>Pick an avatar</Text>
          <View style={styles.avatarGrid}>
            {AVATARS.map((emoji) => (
              <Pressable
                key={emoji}
                onPress={() => setAvatar(emoji)}
                style={[styles.avatarCell, avatar === emoji && styles.avatarCellSelected]}
              >
                <Text style={styles.avatarEmoji}>{emoji}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.fieldLabel}>What’s your name?</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Type your name"
            placeholderTextColor={colors.subtle}
            style={styles.input}
            maxLength={20}
            autoCapitalize="words"
          />
          <BigButton
            label="Let’s go! 🚀"
            onPress={addKid}
            disabled={!name.trim() || !avatar}
          />
          {kids.length > 0 && (
            <Pressable onPress={() => setCreating(false)} hitSlop={8}>
              <Text style={styles.cancelLink}>Never mind</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <Pressable
          onPress={() => setCreating(true)}
          style={({ pressed }) => [styles.addCard, pressed && styles.pressed]}
        >
          <Text style={styles.addCardText}>＋ Add a kid</Text>
        </Pressable>
      )}

      {kids.length > 0 && (
        <Pressable
          onPress={() => {
            setManaging((m) => !m);
            setArmedId(null);
          }}
          hitSlop={8}
        >
          <Text style={styles.manageLink}>
            {managing ? 'Done managing' : '🧹 Manage kids'}
          </Text>
        </Pressable>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.xs,
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    color: colors.text,
    fontFamily: roundedFont,
  },
  subtitle: {
    fontSize: 16,
    color: colors.subtle,
    fontWeight: '600',
    fontFamily: roundedFont,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
    fontFamily: roundedFont,
  },
  kidGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  kidCard: {
    flexBasis: '45%',
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    paddingVertical: spacing.lg,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  kidAvatar: {
    fontSize: 52,
  },
  kidName: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    fontFamily: roundedFont,
  },
  removePill: {
    marginTop: spacing.xs,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.lg,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  removePillArmed: {
    backgroundColor: colors.danger,
  },
  removePillText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '800',
    fontFamily: roundedFont,
  },
  removePillTextArmed: {
    color: '#FFFFFF',
  },
  manageLink: {
    textAlign: 'center',
    color: colors.subtle,
    fontWeight: '700',
    padding: spacing.sm,
    fontFamily: roundedFont,
  },
  createCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.subtle,
    fontFamily: roundedFont,
    marginTop: spacing.sm,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  avatarCell: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  avatarCellSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  avatarEmoji: {
    fontSize: 30,
  },
  input: {
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    backgroundColor: colors.bg,
  },
  cancelLink: {
    textAlign: 'center',
    color: colors.subtle,
    fontWeight: '700',
    padding: spacing.sm,
    fontFamily: roundedFont,
  },
  addCard: {
    borderRadius: radius.lg,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  addCardText: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.subtle,
    fontFamily: roundedFont,
  },
});
