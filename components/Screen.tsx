
import React from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme';

export default function Screen({
  children,
  hero,
  inset = true,
  overlap = 34,
  refreshing,
  onRefresh,
}: {
  children: React.ReactNode;
  hero?: React.ReactNode;
  inset?: boolean;
  overlap?: number;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={[
        styles.scroll,
        Platform.OS === 'web' && styles.webScroll,
      ]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={true}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={!!refreshing}
            onRefresh={onRefresh}
            tintColor={C.brand}
          />
        ) : undefined
      }
    >
      {hero ? (
        <View
          style={[
            styles.hero,
            {
              paddingTop: (inset ? insets.top : 0) + 16,
              paddingBottom: overlap + 26,
            },
          ]}
        >
          <View style={styles.c1} />
          <View style={styles.c2} />
          <View style={styles.inner}>{hero}</View>
        </View>
      ) : null}

      <View
        style={[
          styles.inner,
          { paddingHorizontal: 20 },
          hero
            ? {
                marginTop: -overlap,
                paddingTop: overlap === 0 ? 20 : 0,
              }
            : {
                paddingTop: (inset ? insets.top : 0) + 16,
              },
        ]}
      >
        {children}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: C.bg,
  },
  webScroll: {
    height: '100%',
    minHeight: 0,
    overflowY: 'auto',
  } as any,
  content: {
    flexGrow: 1,
    paddingBottom: 48,
  },
  hero: {
    backgroundColor: C.deep,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  inner: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  c1: {
    position: 'absolute',
    top: -60,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  c2: {
    position: 'absolute',
    bottom: -70,
    left: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(18,165,148,0.18)',
  },
});
