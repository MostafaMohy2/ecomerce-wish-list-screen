import React, { useEffect, useState } from 'react';
import {
  Image,
  StyleSheet,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppColors, AppIconSizes, AppRadii } from '../theme/AppTheme';
import { ShimmerBox } from './shimmer/ShimmerBox';

export type AppImageResizeMode = 'cover' | 'contain' | 'stretch' | 'center';
export type AppImagePriority = 'low' | 'normal' | 'high';

export interface AppImageProps {
  uri?: string | null;
  localSource?: ImageSourcePropType;
  resizeMode?: AppImageResizeMode;
  priority?: AppImagePriority;
  borderRadius?: number;
  showShimmerOnLoad?: boolean;
  fallbackIcon?: string;
  accessibilityLabel?: string;
  accessible?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: AppColors.surfaceSubtle,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  shimmerOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
});

export function AppImage({
  uri,
  localSource,
  resizeMode = 'cover',
  priority: _priority = 'normal',
  borderRadius = AppRadii.none,
  showShimmerOnLoad = true,
  fallbackIcon = 'image-outline',
  accessibilityLabel,
  accessible,
  testID,
  style,
}: AppImageProps) {
  const trimmedUri = uri?.trim() ?? '';
  const hasRemoteUri = trimmedUri.length > 0;
  const [isLoaded, setIsLoaded] = useState(Boolean(localSource));
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setIsLoaded(Boolean(localSource));
    setHasError(false);
  }, [localSource, trimmedUri]);

  const showFallback = !localSource && (!hasRemoteUri || hasError);
  const source: ImageSourcePropType | undefined = localSource
    ? localSource
    : hasRemoteUri
    ? { uri: trimmedUri }
    : undefined;

  return (
    <View
      testID={testID}
      accessible={accessible ?? Boolean(accessibilityLabel)}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}
      style={[styles.container, { borderRadius }, style]}
    >
      {showFallback || !source ? (
        <Ionicons
          name={fallbackIcon}
          size={AppIconSizes.xl}
          color={AppColors.textDisabled}
        />
      ) : (
        <>
          <Image
            source={source}
            resizeMode={resizeMode}
            style={styles.image}
            onLoadEnd={() => setIsLoaded(true)}
            onError={() => {
              setHasError(true);
              setIsLoaded(true);
            }}
          />
          {showShimmerOnLoad && !isLoaded ? (
            <ShimmerBox
              height="100%"
              borderRadius={borderRadius}
              style={styles.shimmerOverlay}
            />
          ) : null}
        </>
      )}
    </View>
  );
}
